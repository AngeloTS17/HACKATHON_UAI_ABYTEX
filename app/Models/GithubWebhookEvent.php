<?php

namespace App\Models;

use App\Enums\GithubWebhookEventStatus;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property string $delivery_id
 * @property int|null $repository_id
 * @property string $event_type
 * @property string|null $action
 * @property array<string, mixed> $payload
 * @property GithubWebhookEventStatus $status
 * @property int $attempts
 * @property string|null $error_message
 * @property CarbonInterface $received_at
 * @property CarbonInterface|null $processed_at
 */
class GithubWebhookEvent extends Model
{
    public $timestamps = false;

    protected $table = 'github_webhook_events';

    /** @var list<string> */
    protected $fillable = [
        'delivery_id',
        'repository_id',
        'event_type',
        'action',
        'payload',
        'status',
        'attempts',
        'error_message',
        'received_at',
        'processed_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'payload' => 'array',
            'status' => GithubWebhookEventStatus::class,
            'attempts' => 'integer',
            'received_at' => 'datetime',
            'processed_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<GithubRepository, $this>
     */
    public function repository(): BelongsTo
    {
        return $this->belongsTo(GithubRepository::class, 'repository_id');
    }
}
