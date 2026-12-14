<?php

namespace Database\Seeders;

use App\Enums\OrganizationType;
use App\Enums\ProjectStatus;
use App\Enums\RoleSlug;
use App\Models\Organization;
use App\Models\Project;
use App\Models\ProjectMember;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class BossDemoSeeder extends Seeder
{
    public function run(): void
    {
        $waytech = Organization::query()->firstOrCreate(
            ['name' => 'Waytech Perú', 'type' => OrganizationType::Provider],
            [
                'tax_id' => '20000000001',
                'is_active' => true,
            ],
        );

        $ibr = Organization::query()->firstOrCreate(
            ['name' => 'IBR', 'type' => OrganizationType::Client],
            [
                'tax_id' => '20000000002',
                'is_active' => true,
            ],
        );

        $roles = Role::query()->pluck('id', 'slug');

        $demoUsers = [
            [
                'email' => 'admin@waytech.demo',
                'name' => 'Admin Waytech',
                'organization_id' => $waytech->id,
                'role' => RoleSlug::Superadmin->value,
            ],
            [
                'email' => 'gerencia@waytech.demo',
                'name' => 'Gerente Waytech',
                'organization_id' => $waytech->id,
                'role' => RoleSlug::Manager->value,
            ],
            [
                'email' => 'lider@waytech.demo',
                'name' => 'Líder Técnico BOSS',
                'organization_id' => $waytech->id,
                'role' => RoleSlug::TechnicalLead->value,
            ],
            [
                'email' => 'dev@waytech.demo',
                'name' => 'Desarrollador BOSS',
                'organization_id' => $waytech->id,
                'role' => RoleSlug::Developer->value,
            ],
            [
                'email' => 'cliente@ibr.demo',
                'name' => 'Representante IBR',
                'organization_id' => $ibr->id,
                'role' => RoleSlug::Client->value,
            ],
        ];

        $usersByEmail = [];

        foreach ($demoUsers as $userData) {
            $user = User::query()->firstOrCreate(
                ['email' => $userData['email']],
                [
                    'organization_id' => $userData['organization_id'],
                    'name' => $userData['name'],
                    'password' => Hash::make('abytex123'),
                    'email_verified_at' => now(),
                    'is_active' => true,
                ],
            );

            $roleId = $roles->get($userData['role']);

            if ($roleId !== null) {
                $user->roles()->syncWithoutDetaching([$roleId]);
            }

            $usersByEmail[$userData['email']] = $user;
        }

        $bossProject = Project::query()->firstOrCreate(
            ['code' => 'BOSS'],
            [
                'provider_id' => $waytech->id,
                'client_id' => $ibr->id,
                'name' => 'BOSS — Plataforma Operativa IBR',
                'description' => 'Proyecto demostrativo de trazabilidad de requerimientos para Waytech Perú e IBR.',
                'start_date' => now()->subMonth()->toDateString(),
                'status' => ProjectStatus::Active,
            ],
        );

        $admin = $usersByEmail['admin@waytech.demo'];

        foreach ($usersByEmail as $member) {
            ProjectMember::query()->firstOrCreate(
                [
                    'project_id' => $bossProject->id,
                    'user_id' => $member->id,
                ],
                [
                    'added_by' => $admin->id,
                    'joined_at' => now(),
                    'is_active' => true,
                ],
            );
        }
    }
}
