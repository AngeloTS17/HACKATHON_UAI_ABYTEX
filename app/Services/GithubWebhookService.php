<?php

namespace App\Services;

use App\Enums\GithubInstallationStatus;
use App\Enums\GithubWebhookEventStatus;
use App\Jobs\ProcessGithubWebhookEventJob;
use App\Models\GithubInstallation;
use App\Models\GithubRepository;
use App\Models\GithubWebhookEvent;
use Illuminate\Support\Facades\DB;

class GithubWebhookService
{
    public function __construct(
        private readonly GithubService $githubService,
        private readonly AuditService $auditService,
    ) {}

    public function verifySignature(string $rawPayload, ?string $signatureHeader): bool
    {
        $secret = config('services.github.webhook_secret');

        if (! is_string($secret) || $secret === '' || $signatureHeader === null || $signatureHeader === '') {
            return false;
        }

        $expected = 'sha256='.hash_hmac('sha256', $rawPayload, $secret);

        return hash_equals($expected, $signatureHeader);
    }

    /**
     * Persists the webhook delivery idempotently and dispatches queued processing after commit.
     *
     * @param  array<string, mixed>  $payload
     * @return array{event: GithubWebhookEvent, duplicate: bool}
     */
    public function receiveDelivery(string $deliveryId, string $eventType, array $payload): array
    {
        return DB::transaction(function () use ($deliveryId, $eventType, $payload): array {
            $existing = GithubWebhookEvent::query()
                ->lockForUpdate()
                ->where('delivery_id', $deliveryId)
                ->first();

            if ($existing !== null) {
                if ($existing->status === GithubWebhookEventStatus::Failed) {
                    $existing->update([
                        'status' => GithubWebhookEventStatus::Pending,
                        'error_message' => null,
                    ]);

                    DB::afterCommit(static function () use ($existing): void {
                        ProcessGithubWebhookEventJob::dispatch($existing->id);
                    });

                    return ['event' => $existing, 'duplicate' => false];
                }

                return ['event' => $existing, 'duplicate' => true];
            }

            $externalRepoId = is_array($payload['repository'] ?? null) && is_numeric($payload['repository']['id'] ?? null)
                ? (int) $payload['repository']['id']
                : null;

            $repositoryId = $externalRepoId !== null
                ? GithubRepository::query()->where('github_repository_id', $externalRepoId)->value('id')
                : null;

            $event = GithubWebhookEvent::query()->create([
                'delivery_id' => $deliveryId,
                'repository_id' => is_numeric($repositoryId) ? (int) $repositoryId : null,
                'event_type' => $eventType,
                'action' => isset($payload['action']) && is_string($payload['action']) ? $payload['action'] : null,
                'payload' => $payload,
                'status' => GithubWebhookEventStatus::Pending,
                'attempts' => 0,
                'received_at' => now(),
            ]);

            DB::afterCommit(static function () use ($event): void {
                ProcessGithubWebhookEventJob::dispatch($event->id);
            });

            return ['event' => $event, 'duplicate' => false];
        });
    }

    public function processEvent(GithubWebhookEvent $event): void
    {
        $event->increment('attempts');
        $event->refresh();

        try {
            $handled = match ($event->event_type) {
                'pull_request' => $this->handlePullRequestEvent($event),
                'pull_request_review' => $this->handlePullRequestReviewEvent($event),
                'installation' => $this->handleInstallationEvent($event),
                'installation_repositories' => $this->handleInstallationRepositoriesEvent($event),
                default => false,
            };

            $event->update([
                'status' => $handled
                    ? GithubWebhookEventStatus::Processed
                    : GithubWebhookEventStatus::Ignored,
                'error_message' => null,
                'processed_at' => now(),
            ]);
        } catch (\Throwable $exception) {
            $event->update([
                'status' => GithubWebhookEventStatus::Failed,
                'error_message' => mb_substr($exception->getMessage(), 0, 1000),
                'processed_at' => now(),
            ]);

            throw $exception;
        }
    }

    private function handlePullRequestEvent(GithubWebhookEvent $event): bool
    {
        $payload = $event->payload;
        if (! is_array($payload['pull_request'] ?? null) || ! is_array($payload['repository'] ?? null)) {
            return false;
        }

        $externalRepoId = is_numeric($payload['repository']['id'] ?? null)
            ? (int) $payload['repository']['id']
            : null;

        if ($externalRepoId === null) {
            return false;
        }

        $repository = GithubRepository::query()
            ->with('installation')
            ->where('github_repository_id', $externalRepoId)
            ->first();

        if ($repository === null || ! $repository->is_active || $repository->installation->status !== GithubInstallationStatus::Active) {
            return false;
        }

        if ($event->repository_id === null) {
            $event->update(['repository_id' => $repository->id]);
        }

        /** @var array<string, mixed> $prPayload */
        $prPayload = $payload['pull_request'];

        $synced = $this->githubService->syncPullRequestFromPayload($repository, $prPayload, null);

        return $synced !== null;
    }

    private function handlePullRequestReviewEvent(GithubWebhookEvent $event): bool
    {
        $payload = $event->payload;
        if ($event->action !== 'submitted' || ! is_array($payload['repository'] ?? null) || ! is_array($payload['pull_request'] ?? null)) {
            return false;
        }

        $externalRepoId = is_numeric($payload['repository']['id'] ?? null)
            ? (int) $payload['repository']['id']
            : null;

        if ($externalRepoId === null) {
            return false;
        }

        $repository = GithubRepository::query()
            ->with('installation')
            ->where('github_repository_id', $externalRepoId)
            ->first();

        if ($repository === null || ! $repository->is_active || $repository->installation->status !== GithubInstallationStatus::Active) {
            return false;
        }

        $this->auditService->record(
            auditable: $repository,
            event: 'github_pr_review_submitted',
            actor: null,
            projectId: $repository->project_id,
            newValues: [
                'pr_number' => $payload['pull_request']['number'] ?? null,
                'review_state' => is_array($payload['review'] ?? null) ? ($payload['review']['state'] ?? null) : null,
            ],
        );

        return true;
    }

    private function handleInstallationEvent(GithubWebhookEvent $event): bool
    {
        $payload = $event->payload;
        $externalInstallationId = is_array($payload['installation'] ?? null) && is_numeric($payload['installation']['id'] ?? null)
            ? (int) $payload['installation']['id']
            : null;

        if ($externalInstallationId === null) {
            return false;
        }

        $installation = GithubInstallation::query()
            ->where('github_installation_id', $externalInstallationId)
            ->first();

        if ($installation === null) {
            return false;
        }

        $newStatus = match ($event->action) {
            'deleted' => GithubInstallationStatus::Revoked,
            'suspend' => GithubInstallationStatus::Suspended,
            'unsuspend', 'created' => GithubInstallationStatus::Active,
            default => null,
        };

        if ($newStatus === null) {
            return false;
        }

        DB::transaction(function () use ($installation, $newStatus): void {
            $oldStatus = $installation->status->value;
            $installation->update(['status' => $newStatus]);

            if ($newStatus === GithubInstallationStatus::Revoked) {
                $installation->repositories()->update(['is_active' => false]);
            }

            $this->auditService->record(
                auditable: $installation,
                event: 'github_installation_status_changed',
                actor: null,
                oldValues: ['status' => $oldStatus],
                newValues: ['status' => $newStatus->value],
            );
        });

        return true;
    }

    private function handleInstallationRepositoriesEvent(GithubWebhookEvent $event): bool
    {
        $payload = $event->payload;
        $removed = $payload['repositories_removed'] ?? [];

        if (! is_array($removed) || $removed === []) {
            return false;
        }

        $removedIds = [];
        foreach ($removed as $repo) {
            if (is_array($repo) && is_numeric($repo['id'] ?? null)) {
                $removedIds[] = (int) $repo['id'];
            }
        }

        if ($removedIds === []) {
            return false;
        }

        GithubRepository::query()
            ->whereIn('github_repository_id', $removedIds)
            ->update(['is_active' => false]);

        return true;
    }
}
