<?php

namespace App\Services;

use App\Enums\RoleSlug;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class UserService
{
    /**
     * @return Builder<User>
     */
    public function visibleUsersQuery(User $actor): Builder
    {
        $query = User::query()
            ->with(['organization:id,name,type,is_active', 'roles:id,name,slug']);

        if ($actor->isSuperAdmin()) {
            return $query;
        }

        return $query->where('organization_id', $actor->organization_id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function createUser(User $actor, array $data): User
    {
        $organizationId = $actor->isSuperAdmin()
            ? (int) $data['organization_id']
            : $actor->organization_id;

        /** @var list<string> $roleSlugs */
        $roleSlugs = $data['roles'] ?? [];
        $roleIds = $this->resolveAllowedRoleIds($actor, $roleSlugs);

        return DB::transaction(function () use ($data, $organizationId, $roleIds): User {
            $user = User::query()->create([
                'organization_id' => $organizationId,
                'name' => (string) $data['name'],
                'email' => (string) $data['email'],
                'password' => (string) $data['password'],
                'avatar_path' => $data['avatar_path'] ?? null,
                'is_active' => (bool) ($data['is_active'] ?? true),
            ]);

            if ($roleIds !== []) {
                $user->roles()->sync($roleIds);
            }

            return $user->load(['organization:id,name,type,is_active', 'roles:id,name,slug']);
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function updateUser(User $actor, User $target, array $data): User
    {
        if (! $actor->isSuperAdmin() && array_key_exists('organization_id', $data) && (int) $data['organization_id'] !== $actor->organization_id) {
            throw ValidationException::withMessages([
                'organization_id' => ['No tiene permisos para asignar usuarios a otra organización.'],
            ]);
        }

        $roleIds = null;
        if (array_key_exists('roles', $data)) {
            /** @var list<string> $roleSlugs */
            $roleSlugs = $data['roles'];
            $roleIds = $this->resolveAllowedRoleIds($actor, $roleSlugs);
        }

        return DB::transaction(function () use ($target, $data, $roleIds): User {
            $updatable = array_intersect_key($data, array_flip([
                'organization_id',
                'name',
                'email',
                'password',
                'avatar_path',
                'is_active',
            ]));

            if (array_key_exists('password', $updatable) && ($updatable['password'] === null || $updatable['password'] === '')) {
                unset($updatable['password']);
            }

            $target->fill($updatable);
            $target->save();

            if ($roleIds !== null) {
                $target->roles()->sync($roleIds);
            }

            return $target->load(['organization:id,name,type,is_active', 'roles:id,name,slug']);
        });
    }

    /**
     * @param  list<string>  $roleSlugs
     * @return list<int>
     */
    private function resolveAllowedRoleIds(User $actor, array $roleSlugs): array
    {
        if ($roleSlugs === []) {
            return [];
        }

        if (! $actor->isSuperAdmin() && in_array(RoleSlug::Superadmin->value, $roleSlugs, true)) {
            throw ValidationException::withMessages([
                'roles' => ['Solo un superadministrador puede asignar el rol superadmin.'],
            ]);
        }

        /** @var list<int> $ids */
        $ids = Role::query()
            ->whereIn('slug', $roleSlugs)
            ->pluck('id')
            ->map(static fn (mixed $id): int => (int) $id)
            ->values()
            ->all();

        return $ids;
    }
}
