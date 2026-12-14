<?php

namespace App\Models;

use App\Enums\DeploymentEnvironment;
use App\Enums\DeploymentStatus;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $project_id
 * @property int $created_by
 * @property string $version
 * @property string $title
 * @property string|null $release_notes
 * @property DeploymentEnvironment $environment
 * @property DeploymentStatus $status
 * @property CarbonInterface|null $scheduled_at
 * @property CarbonInterface|null $deployed_at
 * @property CarbonInterface|null $created_at
 * @property CarbonInterface|null $updated_at
 */
class Deployment extends Model
{
    protected $table = 'deployments';

    /** @var list<string> */
    protected $fillable = [
        'project_id',
        'created_by',
        'version',
        'title',
        'release_notes',
        'environment',
        'status',
        'scheduled_at',
        'deployed_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'environment' => DeploymentEnvironment::class,
            'status' => DeploymentStatus::class,
            'scheduled_at' => 'datetime',
            'deployed_at' => 'datetime',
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
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return BelongsToMany<Requirement, $this>
     */
    public function requirements(): BelongsToMany
    {
        return $this->belongsToMany(
            Requirement::class,
            'deployment_requirement',
            'deployment_id',
            'requirement_id',
        )->withPivot(['id', 'requirement_update_id', 'notes', 'created_at']);
    }

    /**
     * @return HasMany<RequirementApproval, $this>
     */
    public function approvals(): HasMany
    {
        return $this->hasMany(RequirementApproval::class, 'deployment_id');
    }
}
