<?php

namespace App\Services;

use App\Enums\GithubInstallationStatus;
use App\Enums\GithubPullRequestState;
use App\Enums\PullRequestLinkSource;
use App\Models\GithubInstallation;
use App\Models\GithubPullRequest;
use App\Models\GithubRepository;
use App\Models\Organization;
use App\Models\Project;
use App\Models\Requirement;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class GithubService
{
    public const REQUIREMENT_CODE_PATTERN = '/\b[A-Z][A-Z0-9]*-REQ-\d+\b/i';

    public function __construct(private readonly AuditService $auditService) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public function registerInstallation(Organization $organization, User $actor, array $data): GithubInstallation
    {
        if (! $organization->is_active) {
            throw ValidationException::withMessages([
                'organization_id' => ['La organización seleccionada está inactiva.'],
            ]);
        }

        return DB::transaction(function () use ($organization, $actor, $data): GithubInstallation {
            $installation = GithubInstallation::query()->updateOrCreate(
                ['github_installation_id' => (int) $data['github_installation_id']],
                [
                    'organization_id' => $organization->id,
                    'github_account_id' => (int) $data['github_account_id'],
                    'account_login' => (string) $data['account_login'],
                    'account_type' => (string) $data['account_type'],
                    'connected_by' => $actor->id,
                    'status' => (string) ($data['status'] ?? GithubInstallationStatus::Active->value),
                    'last_synced_at' => now(),
                ],
            );

            $this->auditService->record(
                auditable: $installation,
                event: 'github_installation_registered',
                actor: $actor,
                newValues: [
                    'organization_id' => $organization->id,
                    'github_installation_id' => $installation->github_installation_id,
                    'account_login' => $installation->account_login,
                    'status' => $installation->status->value,
                ],
            );

            return $installation->load('organization:id,name,type');
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function attachRepository(
        Project $project,
        GithubInstallation $installation,
        User $actor,
        array $data,
    ): GithubRepository {
        if ($installation->status !== GithubInstallationStatus::Active) {
            throw ValidationException::withMessages([
                'github_installation_id' => ['La instalación de GitHub debe estar activa para vincular repositorios.'],
            ]);
        }

        if ($installation->organization_id !== $project->provider_id) {
            throw ValidationException::withMessages([
                'github_installation_id' => ['La instalación de GitHub debe pertenecer a la organización proveedora del proyecto.'],
            ]);
        }

        $externalRepoId = (int) $data['github_repository_id'];
        $existing = GithubRepository::query()
            ->where('github_repository_id', $externalRepoId)
            ->first();

        if ($existing !== null && $existing->project_id !== $project->id) {
            throw ValidationException::withMessages([
                'github_repository_id' => ['Este repositorio ya está asignado a otro proyecto y no puede reasignarse silenciosamente.'],
            ]);
        }

        return DB::transaction(function () use ($project, $installation, $actor, $data, $externalRepoId): GithubRepository {
            $owner = (string) $data['owner'];
            $name = (string) $data['name'];

            $repository = GithubRepository::query()->updateOrCreate(
                ['github_repository_id' => $externalRepoId],
                [
                    'project_id' => $project->id,
                    'github_installation_id' => $installation->id,
                    'owner' => $owner,
                    'name' => $name,
                    'full_name' => (string) ($data['full_name'] ?? "{$owner}/{$name}"),
                    'html_url' => (string) $data['html_url'],
                    'default_branch' => (string) ($data['default_branch'] ?? 'main'),
                    'is_private' => (bool) ($data['is_private'] ?? true),
                    'is_active' => (bool) ($data['is_active'] ?? true),
                    'last_synced_at' => now(),
                ],
            );

            $this->auditService->record(
                auditable: $repository,
                event: 'github_repository_attached',
                actor: $actor,
                projectId: $project->id,
                newValues: [
                    'github_repository_id' => $repository->github_repository_id,
                    'full_name' => $repository->full_name,
                    'is_active' => $repository->is_active,
                ],
            );

            return $repository->load('installation:id,account_login,status');
        });
    }

    /**
     * Extracts unique uppercase requirement codes (e.g. BOSS-REQ-001) from PR title, body, and branch.
     *
     * @return list<string>
     */
    public function extractRequirementCodes(string $title, ?string $body, string $headBranch): array
    {
        $haystack = $title.' '.($body ?? '').' '.$headBranch;
        preg_match_all(self::REQUIREMENT_CODE_PATTERN, $haystack, $matches);

        if ($matches[0] === []) {
            return [];
        }

        return array_values(array_unique(array_map('strtoupper', $matches[0])));
    }

    /**
     * Upserts a GitHub Pull Request idempotently and links matching requirements in the same project.
     * NEVER modifies requirements.progress, requirements.status, or closed_at.
     *
     * @param  array<string, mixed>  $prPayload
     */
    public function syncPullRequestFromPayload(
        GithubRepository $repository,
        array $prPayload,
        ?User $actor = null,
    ): ?GithubPullRequest {
        $repository->loadMissing('installation');

        if (! $repository->is_active || $repository->installation->status !== GithubInstallationStatus::Active) {
            return null;
        }

        return DB::transaction(function () use ($repository, $prPayload, $actor): GithubPullRequest {
            $storageTimezone = (string) config('app.timezone', 'UTC');
            $githubPrId = (int) $prPayload['id'];
            $incomingUpdatedAt = CarbonImmutable::parse((string) ($prPayload['updated_at'] ?? now()->toIso8601String()))
                ->setTimezone($storageTimezone);
            $incomingCreatedAt = CarbonImmutable::parse((string) ($prPayload['created_at'] ?? $incomingUpdatedAt->toIso8601String()))
                ->setTimezone($storageTimezone);

            $existing = GithubPullRequest::query()
                ->lockForUpdate()
                ->where('github_pr_id', $githubPrId)
                ->first();

            // Protect against out-of-order deliveries: never regress technical state from an older event.
            if ($existing !== null && $incomingUpdatedAt->lt($existing->github_updated_at)) {
                return $existing;
            }

            $rawState = strtolower((string) ($prPayload['state'] ?? 'open'));
            $isMerged = (bool) ($prPayload['merged'] ?? false) || ! empty($prPayload['merged_at']);

            $normalizedState = match (true) {
                $isMerged => GithubPullRequestState::Merged,
                $rawState === 'closed' => GithubPullRequestState::Closed,
                default => GithubPullRequestState::Open,
            };

            /** @var array<string, mixed> $head */
            $head = is_array($prPayload['head'] ?? null) ? $prPayload['head'] : [];
            /** @var array<string, mixed> $base */
            $base = is_array($prPayload['base'] ?? null) ? $prPayload['base'] : [];
            /** @var array<string, mixed> $author */
            $author = is_array($prPayload['user'] ?? null) ? $prPayload['user'] : [];

            $headBranch = (string) ($head['ref'] ?? $prPayload['head_branch'] ?? 'unknown');
            $baseBranch = (string) ($base['ref'] ?? $prPayload['base_branch'] ?? $repository->default_branch);
            $title = (string) ($prPayload['title'] ?? '');
            $body = isset($prPayload['body']) && is_string($prPayload['body']) ? $prPayload['body'] : null;

            $attributes = [
                'repository_id' => $repository->id,
                'number' => (int) $prPayload['number'],
                'title' => $title,
                'body' => $body,
                'author_login' => (string) ($author['login'] ?? $prPayload['author_login'] ?? 'unknown'),
                'github_author_id' => isset($author['id']) && is_numeric($author['id'])
                    ? (int) $author['id']
                    : (isset($prPayload['github_author_id']) && is_numeric($prPayload['github_author_id']) ? (int) $prPayload['github_author_id'] : null),
                'head_branch' => $headBranch,
                'base_branch' => $baseBranch,
                'head_sha' => isset($head['sha']) && is_string($head['sha'])
                    ? $head['sha']
                    : (isset($prPayload['head_sha']) && is_string($prPayload['head_sha']) ? $prPayload['head_sha'] : $existing?->head_sha),
                'merge_commit_sha' => isset($prPayload['merge_commit_sha']) && is_string($prPayload['merge_commit_sha'])
                    ? $prPayload['merge_commit_sha']
                    : $existing?->merge_commit_sha,
                'html_url' => (string) ($prPayload['html_url'] ?? ''),
                'state' => $normalizedState->value,
                'is_draft' => (bool) ($prPayload['draft'] ?? $prPayload['is_draft'] ?? false),
                'additions' => isset($prPayload['additions']) && is_numeric($prPayload['additions'])
                    ? (int) $prPayload['additions']
                    : $existing?->additions,
                'deletions' => isset($prPayload['deletions']) && is_numeric($prPayload['deletions'])
                    ? (int) $prPayload['deletions']
                    : $existing?->deletions,
                'changed_files' => isset($prPayload['changed_files']) && is_numeric($prPayload['changed_files'])
                    ? (int) $prPayload['changed_files']
                    : $existing?->changed_files,
                'github_created_at' => $incomingCreatedAt,
                'github_updated_at' => $incomingUpdatedAt,
                'merged_at' => ! empty($prPayload['merged_at'])
                    ? CarbonImmutable::parse((string) $prPayload['merged_at'])->setTimezone($storageTimezone)
                    : ($normalizedState === GithubPullRequestState::Merged
                        ? ($existing !== null && $existing->merged_at !== null ? $existing->merged_at : $incomingUpdatedAt)
                        : null),
                'closed_at' => ! empty($prPayload['closed_at'])
                    ? CarbonImmutable::parse((string) $prPayload['closed_at'])->setTimezone($storageTimezone)
                    : null,
            ];

            $oldState = $existing?->state->value;

            $pullRequest = GithubPullRequest::query()->updateOrCreate(
                ['github_pr_id' => $githubPrId],
                $attributes,
            );

            $repository->update(['last_synced_at' => now()]);

            // Automatic requirement linking within the same project ONLY.
            // Never overwrites or removes manual links.
            $codes = $this->extractRequirementCodes($title, $body, $headBranch);
            if ($codes !== []) {
                $matchingRequirementIds = Requirement::query()
                    ->where('project_id', $repository->project_id)
                    ->whereIn('code', $codes)
                    ->pluck('id');

                foreach ($matchingRequirementIds as $requirementId) {
                    $alreadyLinked = DB::table('requirement_pull_request')
                        ->where('requirement_id', $requirementId)
                        ->where('pull_request_id', $pullRequest->id)
                        ->exists();

                    if (! $alreadyLinked) {
                        $pullRequest->requirements()->attach((int) $requirementId, [
                            'linked_by' => null,
                            'link_source' => PullRequestLinkSource::Automatic->value,
                        ]);
                    }
                }
            }

            $this->auditService->record(
                auditable: $pullRequest,
                event: $existing === null ? 'github_pr_imported' : 'github_pr_synced',
                actor: $actor,
                projectId: $repository->project_id,
                oldValues: $oldState !== null ? ['state' => $oldState] : null,
                newValues: [
                    'repository_id' => $repository->id,
                    'number' => $pullRequest->number,
                    'state' => $pullRequest->state->value,
                    'is_draft' => $pullRequest->is_draft,
                ],
            );

            return $pullRequest->load('requirements:id,code,title,status,progress');
        });
    }

    public function linkPullRequestManually(
        Requirement $requirement,
        GithubPullRequest $pullRequest,
        User $actor,
    ): void {
        $pullRequest->loadMissing('repository');

        if ($pullRequest->repository->project_id !== $requirement->project_id) {
            throw ValidationException::withMessages([
                'pull_request_id' => ['El Pull Request debe pertenecer a un repositorio del mismo proyecto que el requerimiento.'],
            ]);
        }

        DB::transaction(function () use ($requirement, $pullRequest, $actor): void {
            $exists = DB::table('requirement_pull_request')
                ->where('requirement_id', $requirement->id)
                ->where('pull_request_id', $pullRequest->id)
                ->exists();

            if ($exists) {
                $requirement->pullRequests()->updateExistingPivot($pullRequest->id, [
                    'linked_by' => $actor->id,
                    'link_source' => PullRequestLinkSource::Manual->value,
                ]);
            } else {
                $requirement->pullRequests()->attach($pullRequest->id, [
                    'linked_by' => $actor->id,
                    'link_source' => PullRequestLinkSource::Manual->value,
                ]);
            }

            $this->auditService->record(
                auditable: $requirement,
                event: 'github_pr_linked_manually',
                actor: $actor,
                projectId: $requirement->project_id,
                newValues: [
                    'pull_request_id' => $pullRequest->id,
                    'number' => $pullRequest->number,
                    'link_source' => PullRequestLinkSource::Manual->value,
                ],
            );
        });
    }

    public function unlinkPullRequest(
        Requirement $requirement,
        GithubPullRequest $pullRequest,
        User $actor,
    ): void {
        DB::transaction(function () use ($requirement, $pullRequest, $actor): void {
            $detached = $requirement->pullRequests()->detach($pullRequest->id);

            if ($detached > 0) {
                $this->auditService->record(
                    auditable: $requirement,
                    event: 'github_pr_unlinked',
                    actor: $actor,
                    projectId: $requirement->project_id,
                    oldValues: [
                        'pull_request_id' => $pullRequest->id,
                        'number' => $pullRequest->number,
                    ],
                );
            }
        });
    }

    /**
     * Independent technical integration metric (separate from functional progress).
     * Returns percentage = null when no PRs are linked (never 100%).
     *
     * @return array{
     *     total_prs: int,
     *     merged_prs: int,
     *     open_prs: int,
     *     closed_prs: int,
     *     percentage: float|null,
     *     label: string
     * }
     */
    public function calculateTechnicalIntegration(Requirement $requirement): array
    {
        $prs = $requirement->relationLoaded('pullRequests')
            ? $requirement->pullRequests
            : $requirement->pullRequests()->get();

        $total = $prs->count();
        $merged = $prs->where('state', GithubPullRequestState::Merged)->count();
        $open = $prs->where('state', GithubPullRequestState::Open)->count();
        $closed = $prs->where('state', GithubPullRequestState::Closed)->count();

        if ($total === 0) {
            return [
                'total_prs' => 0,
                'merged_prs' => 0,
                'open_prs' => 0,
                'closed_prs' => 0,
                'percentage' => null,
                'label' => 'Sin PR vinculados',
            ];
        }

        $percentage = round(($merged / $total) * 100, 2);

        return [
            'total_prs' => $total,
            'merged_prs' => $merged,
            'open_prs' => $open,
            'closed_prs' => $closed,
            'percentage' => $percentage,
            'label' => "{$merged}/{$total} PR fusionados ({$percentage}%)",
        ];
    }

    /**
     * Restricts private technical GitHub metadata (body, branches, SHA, URLs) for client users.
     *
     * @return array<string, mixed>
     */
    public function formatPullRequestForUser(GithubPullRequest $pullRequest, User $user): array
    {
        $pullRequest->loadMissing('repository:id,name,full_name');
        $pivotSource = $pullRequest->getAttribute('pivot')?->getAttribute('link_source');

        if ($user->isClientUser() && ! $user->isSuperAdmin()) {
            return [
                'id' => $pullRequest->id,
                'repository_name' => $pullRequest->repository->name,
                'number' => $pullRequest->number,
                'title' => $pullRequest->title,
                'state' => $pullRequest->state->value,
                'is_draft' => $pullRequest->is_draft,
                'merged_at' => $pullRequest->merged_at?->toIso8601String(),
                'closed_at' => $pullRequest->closed_at?->toIso8601String(),
                'github_updated_at' => $pullRequest->github_updated_at->toIso8601String(),
                'link_source' => $pivotSource,
            ];
        }

        return [
            'id' => $pullRequest->id,
            'repository_id' => $pullRequest->repository_id,
            'repository_full_name' => $pullRequest->repository->full_name,
            'github_pr_id' => $pullRequest->github_pr_id,
            'number' => $pullRequest->number,
            'title' => $pullRequest->title,
            'body' => $pullRequest->body,
            'author_login' => $pullRequest->author_login,
            'head_branch' => $pullRequest->head_branch,
            'base_branch' => $pullRequest->base_branch,
            'head_sha' => $pullRequest->head_sha,
            'merge_commit_sha' => $pullRequest->merge_commit_sha,
            'html_url' => $pullRequest->html_url,
            'state' => $pullRequest->state->value,
            'is_draft' => $pullRequest->is_draft,
            'additions' => $pullRequest->additions,
            'deletions' => $pullRequest->deletions,
            'changed_files' => $pullRequest->changed_files,
            'github_created_at' => $pullRequest->github_created_at->toIso8601String(),
            'github_updated_at' => $pullRequest->github_updated_at->toIso8601String(),
            'merged_at' => $pullRequest->merged_at?->toIso8601String(),
            'closed_at' => $pullRequest->closed_at?->toIso8601String(),
            'link_source' => $pivotSource,
        ];
    }
}
