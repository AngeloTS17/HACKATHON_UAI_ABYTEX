<?php

namespace App\Models;

use App\Enums\GithubPullRequestState;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * @property int $id
 * @property int $repository_id
 * @property int $github_pr_id
 * @property int $number
 * @property string $title
 * @property string|null $body
 * @property string $author_login
 * @property int|null $github_author_id
 * @property string $head_branch
 * @property string $base_branch
 * @property string|null $head_sha
 * @property string|null $merge_commit_sha
 * @property string $html_url
 * @property GithubPullRequestState $state
 * @property bool $is_draft
 * @property int|null $additions
 * @property int|null $deletions
 * @property int|null $changed_files
 * @property CarbonInterface $github_created_at
 * @property CarbonInterface $github_updated_at
 * @property CarbonInterface|null $merged_at
 * @property CarbonInterface|null $closed_at
 * @property CarbonInterface|null $created_at
 * @property CarbonInterface|null $updated_at
 */
class GithubPullRequest extends Model
{
    protected $table = 'github_pull_requests';

    /** @var list<string> */
    protected $fillable = [
        'repository_id',
        'github_pr_id',
        'number',
        'title',
        'body',
        'author_login',
        'github_author_id',
        'head_branch',
        'base_branch',
        'head_sha',
        'merge_commit_sha',
        'html_url',
        'state',
        'is_draft',
        'additions',
        'deletions',
        'changed_files',
        'github_created_at',
        'github_updated_at',
        'merged_at',
        'closed_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'github_pr_id' => 'integer',
            'number' => 'integer',
            'github_author_id' => 'integer',
            'state' => GithubPullRequestState::class,
            'is_draft' => 'boolean',
            'additions' => 'integer',
            'deletions' => 'integer',
            'changed_files' => 'integer',
            'github_created_at' => 'datetime',
            'github_updated_at' => 'datetime',
            'merged_at' => 'datetime',
            'closed_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<GithubRepository, $this>
     */
    public function repository(): BelongsTo
    {
        return $this->belongsTo(GithubRepository::class, 'repository_id');
    }

    /**
     * @return BelongsToMany<Requirement, $this>
     */
    public function requirements(): BelongsToMany
    {
        return $this->belongsToMany(
            Requirement::class,
            'requirement_pull_request',
            'pull_request_id',
            'requirement_id',
        )->withPivot(['linked_by', 'link_source'])->withTimestamps();
    }
}
