<?php

namespace Database\Seeders;

use App\Enums\RoleSlug;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            [
                'slug' => RoleSlug::Superadmin->value,
                'name' => 'Superadministrador',
                'description' => 'Administración general de la plataforma',
            ],
            [
                'slug' => RoleSlug::Manager->value,
                'name' => 'Gerente',
                'description' => 'Supervisión de proyectos, indicadores y reportes',
            ],
            [
                'slug' => RoleSlug::TechnicalLead->value,
                'name' => 'Líder técnico',
                'description' => 'Gestión de proyectos, requerimientos y asignaciones',
            ],
            [
                'slug' => RoleSlug::Developer->value,
                'name' => 'Desarrollador',
                'description' => 'Registro de avances, evidencias y riesgos',
            ],
            [
                'slug' => RoleSlug::Client->value,
                'name' => 'Cliente',
                'description' => 'Solicitudes, consulta de seguimiento y conformidad',
            ],
        ];

        foreach ($roles as $role) {
            Role::query()->updateOrCreate(
                ['slug' => $role['slug']],
                [
                    'name' => $role['name'],
                    'description' => $role['description'],
                ],
            );
        }
    }
}
