<?php

use App\Enums\OrganizationType;
use App\Enums\RoleSlug;
use App\Models\Organization;
use App\Models\Project;
use App\Models\ProjectMember;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RoleSeeder;

beforeEach(function () {
    $this->seed(RoleSeeder::class);
});

function assignRole(User $user, RoleSlug $slug): User
{
    $role = Role::query()->where('slug', $slug->value)->firstOrFail();
    $user->roles()->syncWithoutDetaching([$role->id]);

    return $user->fresh('roles');
}

test('superadmin can create organizations, users with roles, projects, and members', function () {
    $waytech = Organization::factory()->provider()->create(['name' => 'Waytech Perú']);
    $superadmin = assignRole(User::factory()->create(['organization_id' => $waytech->id]), RoleSlug::Superadmin);

    $clientResponse = $this->actingAs($superadmin)->postJson(route('organizations.store'), [
        'name' => 'IBR',
        'tax_id' => '20000000002',
        'type' => OrganizationType::Client->value,
    ]);

    $clientResponse->assertCreated();
    $clientId = $clientResponse->json('data.id');

    $userResponse = $this->actingAs($superadmin)->postJson(route('users.store'), [
        'organization_id' => $clientId,
        'name' => 'Cliente IBR',
        'email' => 'cliente.ibr@example.com',
        'password' => 'secret-password-123',
        'roles' => [RoleSlug::Client->value],
    ]);

    $userResponse->assertCreated();
    $clientUserId = $userResponse->json('data.id');

    $projectResponse = $this->actingAs($superadmin)->postJson(route('projects.store'), [
        'provider_id' => $waytech->id,
        'client_id' => $clientId,
        'name' => 'Proyecto BOSS',
        'code' => 'boss',
    ]);

    $projectResponse->assertCreated();
    expect($projectResponse->json('data.code'))->toBe('BOSS');
    $projectId = $projectResponse->json('data.id');

    $memberResponse = $this->actingAs($superadmin)->postJson(route('projects.members.store', $projectId), [
        'user_id' => $clientUserId,
    ]);

    $memberResponse->assertCreated();
    expect(ProjectMember::query()->where('project_id', $projectId)->where('user_id', $clientUserId)->exists())->toBeTrue();
});

test('user cannot view projects of another organization or projects without active membership', function () {
    $waytech = Organization::factory()->provider()->create();
    $ibr = Organization::factory()->client()->create();
    $otherClient = Organization::factory()->client()->create();

    $boss = Project::factory()->create([
        'provider_id' => $waytech->id,
        'client_id' => $ibr->id,
        'code' => 'BOSS',
    ]);

    $otherProject = Project::factory()->create([
        'provider_id' => $waytech->id,
        'client_id' => $otherClient->id,
        'code' => 'OTHER',
    ]);

    $ibrUser = assignRole(User::factory()->create(['organization_id' => $ibr->id]), RoleSlug::Client);
    $admin = User::factory()->create(['organization_id' => $waytech->id]);

    ProjectMember::factory()->create([
        'project_id' => $boss->id,
        'user_id' => $ibrUser->id,
        'added_by' => $admin->id,
        'is_active' => true,
    ]);

    $this->actingAs($ibrUser)->getJson(route('projects.show', $boss))->assertOk();
    $this->actingAs($ibrUser)->getJson(route('projects.show', $otherProject))->assertForbidden();

    $indexResponse = $this->actingAs($ibrUser)->getJson(route('projects.index'));
    $indexResponse->assertOk();
    expect($indexResponse->json('data'))->toHaveCount(1);
    expect($indexResponse->json('data.0.code'))->toBe('BOSS');

    ProjectMember::query()
        ->where('project_id', $boss->id)
        ->where('user_id', $ibrUser->id)
        ->update(['is_active' => false]);

    $this->actingAs($ibrUser)->getJson(route('projects.show', $boss))->assertForbidden();
});

test('cannot add user from unrelated organization to a project', function () {
    $waytech = Organization::factory()->provider()->create();
    $ibr = Organization::factory()->client()->create();
    $outsiderOrg = Organization::factory()->client()->create();

    $superadmin = assignRole(User::factory()->create(['organization_id' => $waytech->id]), RoleSlug::Superadmin);
    $outsiderUser = User::factory()->create(['organization_id' => $outsiderOrg->id]);

    $project = Project::factory()->create([
        'provider_id' => $waytech->id,
        'client_id' => $ibr->id,
    ]);

    $this->actingAs($superadmin)
        ->postJson(route('projects.members.store', $project), ['user_id' => $outsiderUser->id])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['user_id']);
});

test('manager cannot assign superadmin role or manage users of another organization', function () {
    $waytech = Organization::factory()->provider()->create();
    $ibr = Organization::factory()->client()->create();

    $manager = assignRole(User::factory()->create(['organization_id' => $waytech->id]), RoleSlug::Manager);
    $ibrUser = User::factory()->create(['organization_id' => $ibr->id]);

    $this->actingAs($manager)
        ->postJson(route('users.store'), [
            'organization_id' => $waytech->id,
            'name' => 'Intentando Escalada',
            'email' => 'escalada@example.com',
            'password' => 'password123',
            'roles' => [RoleSlug::Superadmin->value],
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['roles']);

    $this->actingAs($manager)
        ->patchJson(route('users.update', $ibrUser), ['name' => 'Hackeado'])
        ->assertForbidden();
});
