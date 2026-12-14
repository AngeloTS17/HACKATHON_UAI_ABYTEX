<?php

namespace App\Policies;

use App\Enums\RoleSlug;
use App\Models\User;

class GithubInstallationPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->is_active && $user->hasAnyRole([
            RoleSlug::Superadmin,
            RoleSlug::Manager,
            RoleSlug::TechnicalLead,
        ]);
    }

    public function create(User $user): bool
    {
        return $user->is_active && $user->hasAnyRole([
            RoleSlug::Superadmin,
            RoleSlug::Manager,
        ]);
    }

    public function manageWebhooks(User $user): bool
    {
        return $user->is_active && $user->hasAnyRole([
            RoleSlug::Superadmin,
            RoleSlug::Manager,
        ]);
    }
}
