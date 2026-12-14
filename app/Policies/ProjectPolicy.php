<?php

namespace App\Policies;

use App\Enums\RoleSlug;
use App\Models\Project;
use App\Models\User;

class ProjectPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->is_active;
    }

    public function view(User $user, Project $project): bool
    {
        if (! $user->is_active) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        $belongsToProjectOrg = in_array($user->organization_id, [
            $project->provider_id,
            $project->client_id,
        ], true);

        return $belongsToProjectOrg && $user->isActiveMemberOf($project);
    }

    public function create(User $user): bool
    {
        return $user->is_active && $user->hasAnyRole([
            RoleSlug::Superadmin,
            RoleSlug::Manager,
        ]);
    }

    public function update(User $user, Project $project): bool
    {
        if (! $user->is_active) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        return $user->hasAnyRole([RoleSlug::Manager, RoleSlug::TechnicalLead])
            && $user->organization_id === $project->provider_id
            && $user->isActiveMemberOf($project);
    }

    public function manageMembers(User $user, Project $project): bool
    {
        return $this->update($user, $project);
    }
}
