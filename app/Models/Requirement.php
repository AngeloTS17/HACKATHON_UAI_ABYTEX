<?php

namespace App\Models;

use App\Enums\RequirementPriority;
use App\Enums\RequirementStatus;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property int $id
 * @property int $project_id
 * @property int $category_id
 * @property int $created_by
 * @property int|null $assigned_to
 * @property string $code
 * @property string $title
 * @property string $description
 * @property string|null $acceptance_criteria
 * @property RequirementPriority $priority
 * @property RequirementStatus $status
 * @property int $progress
 * @property string|null $estimated_hours
 * @property CarbonInterface|null $start_date
 * @property CarbonInterface|null $due_date
 * @property CarbonInterface|null $closed_at
 * @property int|null $closed_by
 * @property string|null $closure_notes
 * @property CarbonInterface|null $created_at
 * @property CarbonInterface|null $updated_at
 * @property CarbonInterface|null $deleted_at
 */
class Requirement extends Model
{
    use SoftDeletes;

    protected $table = 'requirements';

    /** @var list<string> */
    protected $fillable = [
        'project_id',
        'category_id',
        'created_by',
        'assigned_to',
        'code',
        'title',
        'description',
        'acceptance_criteria',
        'priority',
        'status',
        'progress',
        'estimated_hours',
        'start_date',
        'due_date',
        'closed_at',
        'closed_by',
        'closure_notes',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'priority' => RequirementPriority::class,
            'status' => RequirementStatus::class,
            'progress' => 'integer',
            'estimated_hours' => 'decimal:2',
            'start_date' => 'date',
            'due_date' => 'date',
            'closed_at' => 'datetime',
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
     * @return BelongsTo<RequirementCategory, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(RequirementCategory::class, 'category_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function closedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'closed_by');
    }

    /**
     * @return HasMany<RequirementUpdate, $this>
     */
    public function updates(): HasMany
    {
        return $this->hasMany(RequirementUpdate::class, 'requirement_id');
    }

    /**
     * @return HasMany<Risk, $this>
     */
    public function risks(): HasMany
    {
        return $this->hasMany(Risk::class, 'requirement_id');
    }

    /**
     * @return HasMany<RequirementComment, $this>
     */
    public function comments(): HasMany
    {
        return $this->hasMany(RequirementComment::class, 'requirement_id');
    }

    /**
     * @return BelongsToMany<Deployment, $this>
     */
    public function deployments(): BelongsToMany
    {
        return $this->belongsToMany(
            Deployment::class,
            'deployment_requirement',
            'requirement_id',
            'deployment_id',
        )->withPivot(['id', 'requirement_update_id', 'notes', 'created_at']);
    }

    /**
     * @return HasMany<RequirementApproval, $this>
     */
    public function approvals(): HasMany
    {
        return $this->hasMany(RequirementApproval::class, 'requirement_id');
    }

    /**
     * @return BelongsToMany<GithubPullRequest, $this>
     */
    public function pullRequests(): BelongsToMany
    {
        return $this->belongsToMany(
            GithubPullRequest::class,
            'requirement_pull_request',
            'requirement_id',
            'pull_request_id',
        )->withPivot(['linked_by', 'link_source'])->withTimestamps();
    }

    /**
     * @return MorphMany<AuditLog, $this>
     */
    public function auditLogs(): MorphMany
    {
        return $this->morphMany(AuditLog::class, 'auditable');
    }
}
