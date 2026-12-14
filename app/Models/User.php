<?php

namespace App\Models;

use App\Enums\OrganizationType;
use App\Enums\RoleSlug;
use Carbon\CarbonInterface;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;

/**
 * @property int $id
 * @property int $organization_id
 * @property string $name
 * @property string $email
 * @property CarbonInterface|null $email_verified_at
 * @property string $password
 * @property string|null $avatar_path
 * @property bool $is_active
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property CarbonInterface|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property CarbonInterface|null $created_at
 * @property CarbonInterface|null $updated_at
 */
#[Fillable(['organization_id', 'name', 'email', 'password', 'avatar_path', 'is_active'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, PasskeyAuthenticatable, TwoFactorAuthenticatable;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Organization, $this>
     */
    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class, 'organization_id');
    }

    /**
     * @return BelongsToMany<Role, $this>
     */
    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'role_user', 'user_id', 'role_id');
    }

    /**
     * @return HasMany<ProjectMember, $this>
     */
    public function projectMemberships(): HasMany
    {
        return $this->hasMany(ProjectMember::class, 'user_id');
    }

    /**
     * @return BelongsToMany<Project, $this>
     */
    public function projects(): BelongsToMany
    {
        return $this->belongsToMany(Project::class, 'project_members', 'user_id', 'project_id')
            ->withPivot(['id', 'added_by', 'joined_at', 'is_active']);
    }

    /**
     * @return HasMany<Requirement, $this>
     */
    public function createdRequirements(): HasMany
    {
        return $this->hasMany(Requirement::class, 'created_by');
    }

    /**
     * @return HasMany<Requirement, $this>
     */
    public function assignedRequirements(): HasMany
    {
        return $this->hasMany(Requirement::class, 'assigned_to');
    }

    /**
     * @return HasMany<RequirementUpdate, $this>
     */
    public function requirementUpdates(): HasMany
    {
        return $this->hasMany(RequirementUpdate::class, 'user_id');
    }

    /**
     * @return HasMany<Evidence, $this>
     */
    public function uploadedEvidences(): HasMany
    {
        return $this->hasMany(Evidence::class, 'uploaded_by');
    }

    /**
     * @return HasMany<Risk, $this>
     */
    public function reportedRisks(): HasMany
    {
        return $this->hasMany(Risk::class, 'reported_by');
    }

    /**
     * @return HasMany<Risk, $this>
     */
    public function assignedRisks(): HasMany
    {
        return $this->hasMany(Risk::class, 'assigned_to');
    }

    /**
     * @return HasMany<RequirementComment, $this>
     */
    public function requirementComments(): HasMany
    {
        return $this->hasMany(RequirementComment::class, 'user_id');
    }

    /**
     * @return HasMany<AuditLog, $this>
     */
    public function auditLogs(): HasMany
    {
        return $this->hasMany(AuditLog::class, 'user_id');
    }

    /**
     * @return HasMany<Deployment, $this>
     */
    public function deployments(): HasMany
    {
        return $this->hasMany(Deployment::class, 'created_by');
    }

    /**
     * @return HasMany<RequirementApproval, $this>
     */
    public function reviewedApprovals(): HasMany
    {
        return $this->hasMany(RequirementApproval::class, 'reviewed_by');
    }

    /**
     * @return HasMany<GithubInstallation, $this>
     */
    public function connectedGithubInstallations(): HasMany
    {
        return $this->hasMany(GithubInstallation::class, 'connected_by');
    }

    public function hasRole(RoleSlug|string $role): bool
    {
        $slug = $role instanceof RoleSlug ? $role->value : $role;

        if ($this->relationLoaded('roles')) {
            return $this->roles->contains('slug', $slug);
        }

        return $this->roles()->where('slug', $slug)->exists();
    }

    /**
     * @param  list<RoleSlug|string>  $roles
     */
    public function hasAnyRole(array $roles): bool
    {
        $slugs = array_map(
            static fn (RoleSlug|string $role): string => $role instanceof RoleSlug ? $role->value : $role,
            $roles,
        );

        if ($this->relationLoaded('roles')) {
            return $this->roles->whereIn('slug', $slugs)->isNotEmpty();
        }

        return $this->roles()->whereIn('slug', $slugs)->exists();
    }

    public function isSuperAdmin(): bool
    {
        return $this->hasRole(RoleSlug::Superadmin);
    }

    public function isClientUser(): bool
    {
        return $this->hasRole(RoleSlug::Client)
            || ($this->organization !== null && $this->organization->type === OrganizationType::Client);
    }

    public function isActiveMemberOf(Project $project): bool
    {
        return $this->projectMemberships()
            ->where('project_id', $project->id)
            ->where('is_active', true)
            ->exists();
    }
}
