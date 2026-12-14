<?php

namespace App\Policies;

use App\Enums\RoleSlug;
use App\Models\User;

class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->is_active && $user->hasAnyRole([
            RoleSlug::Superadmin,
            RoleSlug::Manager,
            RoleSlug::TechnicalLead,
        ]);
    }

    public function view(User $user, User $model): bool
    {
        if (! $user->is_active) {
            return false;
        }

        if ($user->isSuperAdmin() || $user->id === $model->id) {
            return true;
        }

        return $user->hasAnyRole([RoleSlug::Manager, RoleSlug::TechnicalLead])
            && $user->organization_id === $model->organization_id;
    }

    public function create(User $user): bool
    {
        return $user->is_active && $user->hasAnyRole([
            RoleSlug::Superadmin,
            RoleSlug::Manager,
        ]);
    }

    public function update(User $user, User $model): bool
    {
        if (! $user->is_active) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        return $user->hasRole(RoleSlug::Manager)
            && $user->organization_id === $model->organization_id
            && ! $model->isSuperAdmin();
    }
}
