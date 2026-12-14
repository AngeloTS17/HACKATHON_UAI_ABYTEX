<?php

namespace Database\Seeders;

use App\Models\RequirementCategory;
use Illuminate\Database\Seeder;

class RequirementCategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Nueva funcionalidad',
                'description' => 'Implementación de una capacidad funcional nueva',
                'color' => '#2563EB',
            ],
            [
                'name' => 'Corrección de errores',
                'description' => 'Resolución de defectos detectados en pruebas o producción',
                'color' => '#DC2626',
            ],
            [
                'name' => 'Mejora funcional',
                'description' => 'Evolución o ajuste de una funcionalidad existente',
                'color' => '#7C3AED',
            ],
            [
                'name' => 'Optimización de rendimiento',
                'description' => 'Mejora de tiempos de respuesta, consultas o consumo de recursos',
                'color' => '#059669',
            ],
            [
                'name' => 'Integración',
                'description' => 'Conexión con servicios externos, APIs o sistemas del cliente',
                'color' => '#0891B2',
            ],
            [
                'name' => 'Seguridad',
                'description' => 'Controles de acceso, hardening y mitigación de vulnerabilidades',
                'color' => '#D97706',
            ],
            [
                'name' => 'Incidencia',
                'description' => 'Atención de incidentes operativos reportados por usuarios o cliente',
                'color' => '#EA580C',
            ],
        ];

        foreach ($categories as $category) {
            RequirementCategory::query()->updateOrCreate(
                ['name' => $category['name']],
                [
                    'description' => $category['description'],
                    'color' => $category['color'],
                    'is_active' => true,
                ],
            );
        }
    }
}
