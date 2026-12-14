<?php

namespace App\Policies;

use App\Enums\RoleSlug;
use App\Models\Project;
use App\Models\Requirement;
use App\Models\User;

class RequirementPolicy
{
    public function viewAny(User $user, Project $project): bool
    {
        return $this->canAccessProject($user, $project);
    }

    public function view(User $user, Requirement $requirement): bool
    {
        return $this->canAccessProject($user, $requirement->project);
    }

    public function create(User $user, Project $project): bool
    {
        if (! $this->canAccessProject($user, $project)) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        return $user->hasAnyRole([
            RoleSlug::Manager,
            RoleSlug::TechnicalLead,
            RoleSlug::Developer,
            RoleSlug::Client,
        ]);
    }

    public function update(User $user, Requirement $requirement): bool
    {
        return $this->isAuthorizedProviderMember($user, $requirement->project, [
            RoleSlug::Manager,
            RoleSlug::TechnicalLead,
            RoleSlug::Developer,
        ]);
    }

    public function assign(User $user, Requirement $requirement): bool
    {
        return $this->isAuthorizedProviderMember($user, $requirement->project, [
            RoleSlug::Manager,
            RoleSlug::TechnicalLead,
        ]);
    }

    public function recordUpdate(User $user, Requirement $requirement): bool
    {
        return $this->isAuthorizedProviderMember($user, $requirement->project, [
            RoleSlug::Manager,
            RoleSlug::TechnicalLead,
            RoleSlug::Developer,
        ]);
    }

    public function close(User $user, Requirement $requirement): bool
    {
        return $this->isAuthorizedProviderMember($user, $requirement->project, [
            RoleSlug::Manager,
            RoleSlug::TechnicalLead,
        ]);
    }

    public function reopen(User $user, Requirement $requirement): bool
    {
        return $this->isAuthorizedProviderMember($user, $requirement->project, [
            RoleSlug::Manager,
            RoleSlug::TechnicalLead,
        ]);
    }

    public function delete(User $user, Requirement $requirement): bool
    {
        return $this->isAuthorizedProviderMember($user, $requirement->project, [
            RoleSlug::Manager,
        ]);
    }

    private function canAccessProject(User $user, Project $project): bool
    {
        if (! $user->is_active) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        return in_array($user->organization_id, [$project->provider_id, $project->client_id], true)
            && $user->isActiveMemberOf($project);
    }

    /**
     * @param  list<RoleSlug>  $roles
     */
    private function isAuthorizedProviderMember(User $user, Project $project, array $roles): bool
    {
        if (! $user->is_active) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        return $user->organization_id === $project->provider_id
            && $user->isActiveMemberOf($project)
            && $user->hasAnyRole($roles);
    }
}
