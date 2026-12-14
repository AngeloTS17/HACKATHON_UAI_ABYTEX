<?php

namespace App\Policies;

use App\Enums\RoleSlug;
use App\Models\Project;
use App\Models\User;

class AuditLogPolicy
{
    public function viewAny(User $user, Project $project): bool
    {
        if (! $user->is_active) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        return $user->organization_id === $project->provider_id
            && $user->isActiveMemberOf($project)
            && $user->hasAnyRole([
                RoleSlug::Manager,
                RoleSlug::TechnicalLead,
            ]);
    }
}
