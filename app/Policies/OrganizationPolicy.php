<?php

namespace App\Policies;

use App\Enums\RoleSlug;
use App\Models\Organization;
use App\Models\User;

class OrganizationPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->is_active && $user->hasAnyRole([
            RoleSlug::Superadmin,
            RoleSlug::Manager,
        ]);
    }

    public function view(User $user, Organization $organization): bool
    {
        if (! $user->is_active) {
            return false;
        }

        if ($user->isSuperAdmin() || $user->hasRole(RoleSlug::Manager)) {
            return true;
        }

        return $user->organization_id === $organization->id;
    }

    public function create(User $user): bool
    {
        return $user->is_active && $user->isSuperAdmin();
    }

    public function update(User $user, Organization $organization): bool
    {
        return $user->is_active && $user->isSuperAdmin();
    }
}
