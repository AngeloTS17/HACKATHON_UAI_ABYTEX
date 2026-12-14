<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $project_id
 * @property int $github_installation_id
 * @property int $github_repository_id
 * @property string $owner
 * @property string $name
 * @property string $full_name
 * @property string $html_url
 * @property string $default_branch
 * @property bool $is_private
 * @property bool $is_active
 * @property CarbonInterface|null $last_synced_at
 * @property CarbonInterface|null $created_at
 * @property CarbonInterface|null $updated_at
 */
class GithubRepository extends Model
{
    protected $table = 'github_repositories';

    /** @var list<string> */
    protected $fillable = [
        'project_id',
        'github_installation_id',
        'github_repository_id',
        'owner',
        'name',
        'full_name',
        'html_url',
        'default_branch',
        'is_private',
        'is_active',
        'last_synced_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'github_repository_id' => 'integer',
            'is_private' => 'boolean',
            'is_active' => 'boolean',
            'last_synced_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Project, $this>
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'project_id');
    }

    /**
     * @return BelongsTo<GithubInstallation, $this>
     */
    public function installation(): BelongsTo
    {
        return $this->belongsTo(GithubInstallation::class, 'github_installation_id', 'id');
    }

    /**
     * @return HasMany<GithubPullRequest, $this>
     */
    public function pullRequests(): HasMany
    {
        return $this->hasMany(GithubPullRequest::class, 'repository_id');
    }

    /**
     * @return HasMany<GithubWebhookEvent, $this>
     */
    public function webhookEvents(): HasMany
    {
        return $this->hasMany(GithubWebhookEvent::class, 'repository_id');
    }
}
