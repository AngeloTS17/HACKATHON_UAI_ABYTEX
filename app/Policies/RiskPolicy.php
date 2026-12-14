<?php

namespace App\Policies;

use App\Enums\RoleSlug;
use App\Models\Requirement;
use App\Models\Risk;
use App\Models\User;

class RiskPolicy
{
    public function viewAny(User $user, Requirement $requirement): bool
    {
        return $this->canAccessRequirement($user, $requirement);
    }

    public function view(User $user, Risk $risk): bool
    {
        return $this->canAccessRequirement($user, $risk->requirement);
    }

    public function create(User $user, Requirement $requirement): bool
    {
        return $this->isAuthorizedProviderMember($user, $requirement);
    }

    public function update(User $user, Risk $risk): bool
    {
        return $this->isAuthorizedProviderMember($user, $risk->requirement);
    }

    private function canAccessRequirement(User $user, Requirement $requirement): bool
    {
        if (! $user->is_active) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        $project = $requirement->project;

        return in_array($user->organization_id, [$project->provider_id, $project->client_id], true)
            && $user->isActiveMemberOf($project);
    }

    private function isAuthorizedProviderMember(User $user, Requirement $requirement): bool
    {
        if (! $user->is_active) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        $project = $requirement->project;

        return $user->organization_id === $project->provider_id
            && $user->isActiveMemberOf($project)
            && $user->hasAnyRole([
                RoleSlug::Manager,
                RoleSlug::TechnicalLead,
                RoleSlug::Developer,
            ]);
    }
}
