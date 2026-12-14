<?php

namespace Database\Seeders;

use App\Enums\RequirementPriority;
use App\Enums\RequirementStatus;
use App\Enums\RiskStatus;
use App\Models\AuditLog;
use App\Models\Project;
use App\Models\Requirement;
use App\Models\RequirementCategory;
use App\Models\RequirementComment;
use App\Models\RequirementUpdate;
use App\Models\Risk;
use App\Models\User;
use Illuminate\Database\Seeder;

class BossRequirementsSeeder extends Seeder
{
    public function run(): void
    {
        $project = Project::query()->where('code', 'BOSS')->first();

        if ($project === null) {
            $this->call([
                RoleSeeder::class,
                RequirementCategorySeeder::class,
                BossDemoSeeder::class,
            ]);

            $project = Project::query()->where('code', 'BOSS')->firstOrFail();
        }

        $lead = User::query()->where('email', 'lider@waytech.demo')->firstOrFail();
        $dev = User::query()->where('email', 'dev@waytech.demo')->firstOrFail();
        $client = User::query()->where('email', 'cliente@ibr.demo')->firstOrFail();

        $categories = RequirementCategory::query()->pluck('id', 'name');
        $defaultCategoryId = (int) $categories->first();

        $scenarios = [
            [
                'code' => 'BOSS-REQ-001',
                'category' => 'Nueva funcionalidad',
                'created_by' => $client->id,
                'assigned_to' => $dev->id,
                'title' => 'Registro y consulta de reclamos de clientes IBR',
                'description' => 'Permitir registrar reclamos con número de seguimiento, responsable y consulta de estado para clientes de IBR.',
                'acceptance_criteria' => 'Código único por reclamo, trazabilidad de cambios y consulta filtrada por cliente.',
                'priority' => RequirementPriority::Critical,
                'status' => RequirementStatus::Closed,
                'progress' => 100,
                'estimated_hours' => 24.00,
                'start_date' => now()->subDays(20)->toDateString(),
                'due_date' => now()->subDays(5)->toDateString(),
                'closed_at' => now()->subDays(4),
                'closed_by' => $lead->id,
                'closure_notes' => 'Entregado al 100%, validado en staging y cerrado formalmente con conformidad de IBR.',
                'updates' => [
                    [
                        'user_id' => $client->id,
                        'title' => 'Registro inicial del requerimiento',
                        'description' => 'Solicitud registrada inicialmente por IBR al 0%.',
                        'previous_progress' => 0,
                        'new_progress' => 0,
                        'previous_status' => RequirementStatus::Pending->value,
                        'new_status' => RequirementStatus::Pending->value,
                        'hours_spent' => null,
                        'days_ago' => 20,
                    ],
                    [
                        'user_id' => $dev->id,
                        'title' => 'Modelo de datos y endpoints base',
                        'description' => 'Implementación de tablas, validaciones de servidor y creación de reclamos.',
                        'previous_progress' => 0,
                        'new_progress' => 45,
                        'previous_status' => RequirementStatus::Pending->value,
                        'new_status' => RequirementStatus::InProgress->value,
                        'hours_spent' => 10.50,
                        'days_ago' => 15,
                    ],
                    [
                        'user_id' => $dev->id,
                        'title' => 'Pruebas de integración y vista de consulta',
                        'description' => 'Completados filtros, permisos multi-organización y pruebas automatizadas.',
                        'previous_progress' => 45,
                        'new_progress' => 100,
                        'previous_status' => RequirementStatus::InProgress->value,
                        'new_status' => RequirementStatus::Validation->value,
                        'hours_spent' => 12.00,
                        'days_ago' => 7,
                    ],
                    [
                        'user_id' => $lead->id,
                        'title' => 'Cierre de requerimiento',
                        'description' => 'Entregado al 100%, validado en staging y cerrado formalmente con conformidad de IBR.',
                        'previous_progress' => 100,
                        'new_progress' => 100,
                        'previous_status' => RequirementStatus::Validation->value,
                        'new_status' => RequirementStatus::Closed->value,
                        'hours_spent' => null,
                        'days_ago' => 4,
                    ],
                ],
                'risks' => [
                    [
                        'reported_by' => $dev->id,
                        'assigned_to' => $lead->id,
                        'title' => 'Demora en catálogo oficial de motivos de reclamo',
                        'description' => 'El catálogo inicial de IBR podría requerir ajustes durante pruebas.',
                        'probability' => 3,
                        'impact' => 3,
                        'mitigation_plan' => 'Se parametrizó el catálogo en base de datos para actualizaciones sin redespliegue.',
                        'status' => RiskStatus::Mitigated,
                        'resolved_at' => now()->subDays(8),
                    ],
                ],
                'comments' => [
                    [
                        'user_id' => $client->id,
                        'content' => 'Confirmamos que el flujo de consulta cumple con lo solicitado para el piloto.',
                        'is_internal' => false,
                    ],
                ],
            ],
            [
                'code' => 'BOSS-REQ-002',
                'category' => 'Mejora funcional',
                'created_by' => $lead->id,
                'assigned_to' => $dev->id,
                'title' => 'Panel de seguimiento de avances en tiempo real',
                'description' => 'Mostrar timeline histórico de avances, porcentajes y evidencias adjuntas para el equipo técnico y el cliente.',
                'acceptance_criteria' => 'Historial ordenado cronológicamente sin sobrescribir registros anteriores y refresco periódico.',
                'priority' => RequirementPriority::High,
                'status' => RequirementStatus::InProgress,
                'progress' => 60,
                'estimated_hours' => 18.00,
                'start_date' => now()->subDays(10)->toDateString(),
                'due_date' => now()->addDays(5)->toDateString(),
                'closed_at' => null,
                'closed_by' => null,
                'closure_notes' => null,
                'updates' => [
                    [
                        'user_id' => $lead->id,
                        'title' => 'Registro inicial del requerimiento',
                        'description' => 'Requerimiento registrado inicialmente al 0%.',
                        'previous_progress' => 0,
                        'new_progress' => 0,
                        'previous_status' => RequirementStatus::Pending->value,
                        'new_status' => RequirementStatus::Pending->value,
                        'hours_spent' => null,
                        'days_ago' => 10,
                    ],
                    [
                        'user_id' => $dev->id,
                        'title' => 'Análisis de contrato y consultas base',
                        'description' => 'Definidos endpoints de historial y eager loading para evitar consultas N+1.',
                        'previous_progress' => 0,
                        'new_progress' => 25,
                        'previous_status' => RequirementStatus::Pending->value,
                        'new_status' => RequirementStatus::Analysis->value,
                        'hours_spent' => 4.50,
                        'days_ago' => 8,
                    ],
                    [
                        'user_id' => $dev->id,
                        'title' => 'Registro transaccional de avances y evidencias',
                        'description' => 'Implementado bloqueo optimista con lockForUpdate y almacenamiento privado de archivos.',
                        'previous_progress' => 25,
                        'new_progress' => 60,
                        'previous_status' => RequirementStatus::Analysis->value,
                        'new_status' => RequirementStatus::InProgress->value,
                        'hours_spent' => 7.00,
                        'days_ago' => 2,
                    ],
                ],
                'risks' => [
                    [
                        'reported_by' => $dev->id,
                        'assigned_to' => $dev->id,
                        'title' => 'Carga de videos pesados desde redes lentas',
                        'description' => 'Adjuntos de video mayores a 30 MB pueden tardar en subir durante demostraciones.',
                        'probability' => 4,
                        'impact' => 4,
                        'mitigation_plan' => 'Definir límite de 50 MB, validar MIME y mostrar indicador de progreso en frontend.',
                        'status' => RiskStatus::Open,
                        'resolved_at' => null,
                    ],
                    [
                        'reported_by' => $lead->id,
                        'assigned_to' => $lead->id,
                        'title' => 'Desfase horario en visualización de fechas',
                        'description' => 'Diferencias entre UTC y America/Lima al filtrar actividades al final del día.',
                        'probability' => 3,
                        'impact' => 4,
                        'mitigation_plan' => 'Aplicar conversión explícita de rango America/Lima a UTC con intervalo semiabierto.',
                        'status' => RiskStatus::Monitoring,
                        'resolved_at' => null,
                    ],
                ],
                'comments' => [
                    [
                        'user_id' => $dev->id,
                        'content' => 'Nota interna: falta conectar polling de 5 segundos en la vista del cliente.',
                        'is_internal' => true,
                    ],
                ],
            ],
            [
                'code' => 'BOSS-REQ-003',
                'category' => 'Nueva funcionalidad',
                'created_by' => $lead->id,
                'assigned_to' => $dev->id,
                'title' => 'Exportación de seguimiento filtrado a Excel',
                'description' => 'Generar archivo XLSX descargable con los mismos filtros y permisos aplicados en pantalla.',
                'acceptance_criteria' => 'El archivo abre correctamente en Microsoft Excel y refleja el rango de fechas seleccionado.',
                'priority' => RequirementPriority::High,
                'status' => RequirementStatus::InReview,
                'progress' => 85,
                'estimated_hours' => 14.00,
                'start_date' => now()->subDays(9)->toDateString(),
                'due_date' => now()->addDays(2)->toDateString(),
                'closed_at' => null,
                'closed_by' => null,
                'closure_notes' => null,
                'updates' => [
                    [
                        'user_id' => $lead->id,
                        'title' => 'Registro inicial del requerimiento',
                        'description' => 'Requerimiento registrado inicialmente al 0%.',
                        'previous_progress' => 0,
                        'new_progress' => 0,
                        'previous_status' => RequirementStatus::Pending->value,
                        'new_status' => RequirementStatus::Pending->value,
                        'hours_spent' => null,
                        'days_ago' => 9,
                    ],
                    [
                        'user_id' => $dev->id,
                        'title' => 'Consulta unificada de filtros por fecha',
                        'description' => 'Se compartió el query builder base entre listado y exportación.',
                        'previous_progress' => 0,
                        'new_progress' => 50,
                        'previous_status' => RequirementStatus::Pending->value,
                        'new_status' => RequirementStatus::InProgress->value,
                        'hours_spent' => 6.00,
                        'days_ago' => 5,
                    ],
                    [
                        'user_id' => $dev->id,
                        'title' => 'Generación XLSX enviada a QA',
                        'description' => 'Formato de columnas, encabezados y permisos de descarga listos para revisión.',
                        'previous_progress' => 50,
                        'new_progress' => 85,
                        'previous_status' => RequirementStatus::InProgress->value,
                        'new_status' => RequirementStatus::InReview->value,
                        'hours_spent' => 5.50,
                        'days_ago' => 1,
                    ],
                ],
                'risks' => [],
                'comments' => [],
            ],
            [
                'code' => 'BOSS-REQ-004',
                'category' => 'Seguridad',
                'created_by' => $lead->id,
                'assigned_to' => $dev->id,
                'title' => 'Aislamiento multi-organización y protección de evidencias',
                'description' => 'Garantizar en servidor que ningún usuario acceda a proyectos o archivos privados de otra organización.',
                'acceptance_criteria' => 'Pruebas automatizadas verificando respuestas 403 ante intentos IDOR.',
                'priority' => RequirementPriority::Critical,
                'status' => RequirementStatus::Validation,
                'progress' => 100,
                'estimated_hours' => 12.00,
                'start_date' => now()->subDays(12)->toDateString(),
                'due_date' => now()->addDays(1)->toDateString(),
                'closed_at' => null,
                'closed_by' => null,
                'closure_notes' => null,
                'updates' => [
                    [
                        'user_id' => $lead->id,
                        'title' => 'Registro inicial del requerimiento',
                        'description' => 'Requerimiento de seguridad registrado al 0%.',
                        'previous_progress' => 0,
                        'new_progress' => 0,
                        'previous_status' => RequirementStatus::Pending->value,
                        'new_status' => RequirementStatus::Pending->value,
                        'hours_spent' => null,
                        'days_ago' => 12,
                    ],
                    [
                        'user_id' => $dev->id,
                        'title' => 'Policies de proyecto, requerimiento y evidencias completadas',
                        'description' => 'Validado aislamiento en servidor y descarga controlada con header nosniff.',
                        'previous_progress' => 0,
                        'new_progress' => 100,
                        'previous_status' => RequirementStatus::Pending->value,
                        'new_status' => RequirementStatus::Validation->value,
                        'hours_spent' => 11.00,
                        'days_ago' => 3,
                    ],
                ],
                'risks' => [
                    [
                        'reported_by' => $lead->id,
                        'assigned_to' => $dev->id,
                        'title' => 'Exposición accidental de archivos en disco público',
                        'description' => 'Subir evidencias al disco public permitiría acceso directo por URL sin autenticación.',
                        'probability' => 2,
                        'impact' => 5,
                        'mitigation_plan' => 'Forzar uso exclusivo del disco privado local y controlador protegido por EvidencePolicy.',
                        'status' => RiskStatus::Mitigated,
                        'resolved_at' => now()->subDays(3),
                    ],
                ],
                'comments' => [],
            ],
            [
                'code' => 'BOSS-REQ-005',
                'category' => 'Integración',
                'created_by' => $client->id,
                'assigned_to' => null,
                'title' => 'Vinculación de Pull Requests de GitHub con requerimientos',
                'description' => 'Sincronizar PRs mediante GitHub App y webhooks, mostrando indicador técnico separado del avance funcional.',
                'acceptance_criteria' => 'Un PR fusionado no cierra ni cambia automáticamente el porcentaje funcional del requerimiento.',
                'priority' => RequirementPriority::Medium,
                'status' => RequirementStatus::Pending,
                'progress' => 0,
                'estimated_hours' => 20.00,
                'start_date' => now()->addDays(2)->toDateString(),
                'due_date' => now()->addDays(14)->toDateString(),
                'closed_at' => null,
                'closed_by' => null,
                'closure_notes' => null,
                'updates' => [
                    [
                        'user_id' => $client->id,
                        'title' => 'Registro inicial del requerimiento',
                        'description' => 'Propuesta registrada por el cliente pendiente de asignación.',
                        'previous_progress' => 0,
                        'new_progress' => 0,
                        'previous_status' => RequirementStatus::Pending->value,
                        'new_status' => RequirementStatus::Pending->value,
                        'hours_spent' => null,
                        'days_ago' => 1,
                    ],
                ],
                'risks' => [
                    [
                        'reported_by' => $lead->id,
                        'assigned_to' => $lead->id,
                        'title' => 'Disponibilidad de túnel HTTPS para webhooks en demo',
                        'description' => 'Si el entorno local no expone endpoint HTTPS público, los webhooks no llegarán en vivo.',
                        'probability' => 3,
                        'impact' => 4,
                        'mitigation_plan' => 'Soportar resincronización manual por API REST además de la recepción de webhooks.',
                        'status' => RiskStatus::Open,
                        'resolved_at' => null,
                    ],
                ],
                'comments' => [],
            ],
        ];

        foreach ($scenarios as $scenario) {
            if (Requirement::withTrashed()->where('code', $scenario['code'])->exists()) {
                continue;
            }

            $categoryId = (int) ($categories->get($scenario['category']) ?? $defaultCategoryId);

            $requirement = Requirement::query()->create([
                'project_id' => $project->id,
                'category_id' => $categoryId,
                'created_by' => $scenario['created_by'],
                'assigned_to' => $scenario['assigned_to'],
                'code' => $scenario['code'],
                'title' => $scenario['title'],
                'description' => $scenario['description'],
                'acceptance_criteria' => $scenario['acceptance_criteria'],
                'priority' => $scenario['priority'],
                'status' => $scenario['status'],
                'progress' => $scenario['progress'],
                'estimated_hours' => $scenario['estimated_hours'],
                'start_date' => $scenario['start_date'],
                'due_date' => $scenario['due_date'],
                'closed_at' => $scenario['closed_at'],
                'closed_by' => $scenario['closed_by'],
                'closure_notes' => $scenario['closure_notes'],
            ]);

            foreach ($scenario['updates'] as $updateData) {
                RequirementUpdate::query()->create([
                    'requirement_id' => $requirement->id,
                    'user_id' => $updateData['user_id'],
                    'title' => $updateData['title'],
                    'description' => $updateData['description'],
                    'previous_progress' => $updateData['previous_progress'],
                    'new_progress' => $updateData['new_progress'],
                    'previous_status' => $updateData['previous_status'],
                    'new_status' => $updateData['new_status'],
                    'hours_spent' => $updateData['hours_spent'],
                    'created_at' => now()->subDays($updateData['days_ago']),
                ]);
            }

            foreach ($scenario['risks'] as $riskData) {
                Risk::query()->create([
                    'requirement_id' => $requirement->id,
                    'reported_by' => $riskData['reported_by'],
                    'assigned_to' => $riskData['assigned_to'],
                    'title' => $riskData['title'],
                    'description' => $riskData['description'],
                    'probability' => $riskData['probability'],
                    'impact' => $riskData['impact'],
                    'mitigation_plan' => $riskData['mitigation_plan'],
                    'status' => $riskData['status'],
                    'resolved_at' => $riskData['resolved_at'],
                ]);
            }

            foreach ($scenario['comments'] as $commentData) {
                RequirementComment::query()->create([
                    'requirement_id' => $requirement->id,
                    'user_id' => $commentData['user_id'],
                    'content' => $commentData['content'],
                    'is_internal' => $commentData['is_internal'],
                ]);
            }

            AuditLog::query()->create([
                'user_id' => $scenario['created_by'],
                'project_id' => $project->id,
                'auditable_type' => $requirement->getMorphClass(),
                'auditable_id' => $requirement->id,
                'event' => 'seeded',
                'new_values' => [
                    'code' => $requirement->code,
                    'status' => $requirement->status->value,
                    'progress' => $requirement->progress,
                ],
                'created_at' => now()->subDays($scenario['updates'][0]['days_ago']),
            ]);
        }
    }
}
