<?php

namespace App\Policies;

use App\Enums\RoleSlug;
use App\Models\GithubRepository;
use App\Models\Project;
use App\Models\User;

class GithubRepositoryPolicy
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
                RoleSlug::Developer,
            ]);
    }

    public function manage(User $user, Project $project): bool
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

    public function update(User $user, GithubRepository $repository): bool
    {
        return $this->manage($user, $repository->project);
    }

    public function sync(User $user, GithubRepository $repository): bool
    {
        if (! $user->is_active) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        return $user->organization_id === $repository->project->provider_id
            && $user->isActiveMemberOf($repository->project)
            && $user->hasAnyRole([
                RoleSlug::Manager,
                RoleSlug::TechnicalLead,
                RoleSlug::Developer,
            ]);
    }
}
