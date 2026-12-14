<?php

namespace App\Jobs;

use App\Models\GithubWebhookEvent;
use App\Services\GithubWebhookService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class ProcessGithubWebhookEventJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /** @var list<int> */
    public array $backoff = [10, 30, 60];

    public function __construct(public readonly int $webhookEventId) {}

    public function handle(GithubWebhookService $webhookService): void
    {
        $event = GithubWebhookEvent::query()->find($this->webhookEventId);

        if ($event === null) {
            return;
        }

        $webhookService->processEvent($event);
    }
}
