<?php

namespace App\Models;

use App\Enums\ProjectStatus;
use Carbon\CarbonInterface;
use Database\Factories\ProjectFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $provider_id
 * @property int $client_id
 * @property string $name
 * @property string $code
 * @property string|null $description
 * @property string|null $repository_url
 * @property CarbonInterface|null $start_date
 * @property CarbonInterface|null $end_date
 * @property ProjectStatus $status
 * @property CarbonInterface|null $created_at
 * @property CarbonInterface|null $updated_at
 */
class Project extends Model
{
    /** @use HasFactory<ProjectFactory> */
    use HasFactory;

    protected $table = 'projects';

    /** @var list<string> */
    protected $fillable = [
        'provider_id',
        'client_id',
        'name',
        'code',
        'description',
        'repository_url',
        'start_date',
        'end_date',
        'status',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'status' => ProjectStatus::class,
        ];
    }

    /**
     * @return BelongsTo<Organization, $this>
     */
    public function provider(): BelongsTo
    {
        return $this->belongsTo(Organization::class, 'provider_id');
    }

    /**
     * @return BelongsTo<Organization, $this>
     */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Organization::class, 'client_id');
    }

    /**
     * @return HasMany<ProjectMember, $this>
     */
    public function projectMembers(): HasMany
    {
        return $this->hasMany(ProjectMember::class, 'project_id');
    }

    /**
     * @return BelongsToMany<User, $this>
     */
    public function members(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'project_members', 'project_id', 'user_id')
            ->withPivot(['id', 'added_by', 'joined_at', 'is_active']);
    }

    /**
     * @return HasMany<Requirement, $this>
     */
    public function requirements(): HasMany
    {
        return $this->hasMany(Requirement::class, 'project_id');
    }

    /**
     * @return HasMany<Deployment, $this>
     */
    public function deployments(): HasMany
    {
        return $this->hasMany(Deployment::class, 'project_id');
    }

    /**
     * @return HasMany<AuditLog, $this>
     */
    public function auditLogs(): HasMany
    {
        return $this->hasMany(AuditLog::class, 'project_id');
    }

    /**
     * @return HasMany<GithubRepository, $this>
     */
    public function repositories(): HasMany
    {
        return $this->hasMany(GithubRepository::class, 'project_id');
    }
}
