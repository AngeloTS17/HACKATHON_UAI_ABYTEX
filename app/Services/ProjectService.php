<?php

namespace App\Services;

use App\Enums\OrganizationType;
use App\Enums\ProjectStatus;
use App\Models\Organization;
use App\Models\Project;
use App\Models\ProjectMember;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ProjectService
{
    /**
     * @return Builder<Project>
     */
    public function visibleProjectsQuery(User $user): Builder
    {
        $query = Project::query()
            ->with(['provider:id,name,type,is_active', 'client:id,name,type,is_active'])
            ->withCount(['projectMembers as active_members_count' => function (Builder $builder): void {
                $builder->where('is_active', true);
            }]);

        if ($user->isSuperAdmin()) {
            return $query;
        }

        return $query
            ->where(function (Builder $orgQuery) use ($user): void {
                $orgQuery
                    ->where('provider_id', $user->organization_id)
                    ->orWhere('client_id', $user->organization_id);
            })
            ->whereHas('projectMembers', function (Builder $memberQuery) use ($user): void {
                $memberQuery
                    ->where('user_id', $user->id)
                    ->where('is_active', true);
            });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function createProject(User $actor, array $data): Project
    {
        $this->assertOrganizationRole((int) $data['provider_id'], OrganizationType::Provider, 'provider_id');
        $this->assertOrganizationRole((int) $data['client_id'], OrganizationType::Client, 'client_id');

        return DB::transaction(function () use ($actor, $data): Project {
            $project = Project::query()->create([
                'provider_id' => (int) $data['provider_id'],
                'client_id' => (int) $data['client_id'],
                'name' => (string) $data['name'],
                'code' => strtoupper((string) $data['code']),
                'description' => $data['description'] ?? null,
                'repository_url' => $data['repository_url'] ?? null,
                'start_date' => $data['start_date'] ?? null,
                'end_date' => $data['end_date'] ?? null,
                'status' => $data['status'] ?? ProjectStatus::Active->value,
            ]);

            if (in_array($actor->organization_id, [$project->provider_id, $project->client_id], true)) {
                ProjectMember::query()->firstOrCreate(
                    [
                        'project_id' => $project->id,
                        'user_id' => $actor->id,
                    ],
                    [
                        'added_by' => $actor->id,
                        'joined_at' => now(),
                        'is_active' => true,
                    ],
                );
            }

            return $project->load(['provider:id,name,type,is_active', 'client:id,name,type,is_active']);
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function updateProject(Project $project, array $data): Project
    {
        if (array_key_exists('provider_id', $data)) {
            $this->assertOrganizationRole((int) $data['provider_id'], OrganizationType::Provider, 'provider_id');
        }

        if (array_key_exists('client_id', $data)) {
            $this->assertOrganizationRole((int) $data['client_id'], OrganizationType::Client, 'client_id');
        }

        if (array_key_exists('code', $data)) {
            $data['code'] = strtoupper((string) $data['code']);
        }

        $project->fill($data);
        $project->save();

        return $project->load(['provider:id,name,type,is_active', 'client:id,name,type,is_active']);
    }

    public function addMember(Project $project, User $actor, User $member): ProjectMember
    {
        if (! $member->is_active) {
            throw ValidationException::withMessages([
                'user_id' => ['No se puede agregar un usuario inactivo al proyecto.'],
            ]);
        }

        $allowedOrganizations = [$project->provider_id, $project->client_id];

        if (! in_array($member->organization_id, $allowedOrganizations, true)) {
            throw ValidationException::withMessages([
                'user_id' => ['El usuario debe pertenecer a la organización proveedora o cliente del proyecto.'],
            ]);
        }

        $existing = ProjectMember::query()
            ->where('project_id', $project->id)
            ->where('user_id', $member->id)
            ->first();

        if ($existing !== null) {
            $existing->update(['is_active' => true]);

            return $existing->load(['user:id,name,email,organization_id,is_active', 'user.roles:id,name,slug']);
        }

        $projectMember = ProjectMember::query()->create([
            'project_id' => $project->id,
            'user_id' => $member->id,
            'added_by' => $actor->id,
            'joined_at' => now(),
            'is_active' => true,
        ]);

        return $projectMember->load(['user:id,name,email,organization_id,is_active', 'user.roles:id,name,slug']);
    }

    public function updateMemberStatus(ProjectMember $projectMember, bool $isActive): ProjectMember
    {
        $projectMember->update(['is_active' => $isActive]);

        return $projectMember->load(['user:id,name,email,organization_id,is_active', 'user.roles:id,name,slug']);
    }

    private function assertOrganizationRole(int $organizationId, OrganizationType $expectedType, string $field): void
    {
        $organization = Organization::query()->find($organizationId);

        if ($organization === null || ! $organization->is_active || $organization->type !== $expectedType) {
            throw ValidationException::withMessages([
                $field => ["La organización seleccionada debe estar activa y ser de tipo {$expectedType->value}."],
            ]);
        }
    }
}
