<?php

use App\Enums\RequirementPriority;
use App\Enums\RequirementStatus;
use App\Enums\RiskStatus;
use App\Enums\RoleSlug;
use App\Models\AuditLog;
use App\Models\Organization;
use App\Models\Project;
use App\Models\ProjectMember;
use App\Models\Requirement;
use App\Models\RequirementCategory;
use App\Models\RequirementUpdate;
use App\Models\Risk;
use App\Models\Role;
use App\Models\User;
use Carbon\CarbonImmutable;
use Database\Seeders\RequirementCategorySeeder;
use Database\Seeders\RoleSeeder;
use OpenSpout\Reader\XLSX\Reader;

beforeEach(function () {
    $this->seed([RoleSeeder::class, RequirementCategorySeeder::class]);
});

function createReportingScenario(): array
{
    $waytech = Organization::factory()->provider()->create(['name' => 'Waytech Perú']);
    $ibr = Organization::factory()->client()->create(['name' => 'IBR']);
    $otherClient = Organization::factory()->client()->create(['name' => 'Otra Empresa']);

    $lead = User::factory()->create(['organization_id' => $waytech->id]);
    $clientUser = User::factory()->create(['organization_id' => $ibr->id]);
    $otherClientUser = User::factory()->create(['organization_id' => $otherClient->id]);

    $lead->roles()->attach(Role::query()->where('slug', RoleSlug::TechnicalLead->value)->firstOrFail()->id);
    $clientUser->roles()->attach(Role::query()->where('slug', RoleSlug::Client->value)->firstOrFail()->id);
    $otherClientUser->roles()->attach(Role::query()->where('slug', RoleSlug::Client->value)->firstOrFail()->id);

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

    foreach ([$lead, $clientUser] as $member) {
        ProjectMember::factory()->create([
            'project_id' => $boss->id,
            'user_id' => $member->id,
            'added_by' => $lead->id,
            'is_active' => true,
        ]);
    }

    ProjectMember::factory()->create([
        'project_id' => $otherProject->id,
        'user_id' => $otherClientUser->id,
        'added_by' => $lead->id,
        'is_active' => true,
    ]);

    $category = RequirementCategory::query()->firstOrFail();

    // Old requirement created in January with a recent update in March
    $oldReq = Requirement::query()->create([
        'project_id' => $boss->id,
        'category_id' => $category->id,
        'created_by' => $lead->id,
        'assigned_to' => $lead->id,
        'code' => 'BOSS-REQ-001',
        'title' => 'Requerimiento antiguo con avance reciente',
        'description' => 'Debe aparecer en el rango de marzo aunque se creó en enero.',
        'priority' => RequirementPriority::High,
        'status' => RequirementStatus::InProgress,
        'progress' => 70,
        'created_at' => CarbonImmutable::create(2026, 1, 10, 10, 0, 0, 'America/Lima'),
    ]);

    RequirementUpdate::query()->create([
        'requirement_id' => $oldReq->id,
        'user_id' => $lead->id,
        'title' => 'Avance de enero (fuera de rango)',
        'description' => 'Registro inicial.',
        'previous_progress' => 0,
        'new_progress' => 10,
        'previous_status' => RequirementStatus::Pending->value,
        'new_status' => RequirementStatus::Analysis->value,
        'created_at' => CarbonImmutable::create(2026, 1, 10, 10, 0, 0, 'America/Lima'),
    ]);

    RequirementUpdate::query()->create([
        'requirement_id' => $oldReq->id,
        'user_id' => $lead->id,
        'title' => 'Avance de marzo (dentro de rango)',
        'description' => 'Implementación principal completada.',
        'previous_progress' => 10,
        'new_progress' => 70,
        'previous_status' => RequirementStatus::Analysis->value,
        'new_status' => RequirementStatus::InProgress->value,
        'hours_spent' => 6.5,
        'created_at' => CarbonImmutable::create(2026, 3, 15, 23, 30, 0, 'America/Lima'),
    ]);

    RequirementUpdate::query()->create([
        'requirement_id' => $oldReq->id,
        'user_id' => $lead->id,
        'title' => 'Avance del día siguiente (fuera de rango)',
        'description' => 'Debe excluirse si date_to es 2026-03-15.',
        'previous_progress' => 70,
        'new_progress' => 80,
        'previous_status' => RequirementStatus::InProgress->value,
        'new_status' => RequirementStatus::InProgress->value,
        'created_at' => CarbonImmutable::create(2026, 3, 16, 0, 0, 0, 'America/Lima'),
    ]);

    Risk::query()->create([
        'requirement_id' => $oldReq->id,
        'reported_by' => $lead->id,
        'title' => 'Riesgo abierto',
        'description' => 'Impacto alto',
        'probability' => 4,
        'impact' => 4,
        'status' => RiskStatus::Open,
    ]);

    // Another organization's requirement in the same date range
    $otherReq = Requirement::query()->create([
        'project_id' => $otherProject->id,
        'category_id' => $category->id,
        'created_by' => $otherClientUser->id,
        'code' => 'OTHER-REQ-001',
        'title' => 'Requerimiento privado de otra organización',
        'description' => 'No debe ser visible para IBR.',
        'priority' => RequirementPriority::Medium,
        'status' => RequirementStatus::InProgress,
        'progress' => 40,
    ]);

    RequirementUpdate::query()->create([
        'requirement_id' => $otherReq->id,
        'user_id' => $otherClientUser->id,
        'title' => 'Avance privado',
        'description' => 'No autorizado para IBR.',
        'previous_progress' => 0,
        'new_progress' => 40,
        'previous_status' => RequirementStatus::Pending->value,
        'new_status' => RequirementStatus::InProgress->value,
        'created_at' => CarbonImmutable::create(2026, 3, 15, 12, 0, 0, 'America/Lima'),
    ]);

    AuditLog::query()->create([
        'user_id' => $lead->id,
        'project_id' => $boss->id,
        'auditable_type' => 'Requirement',
        'auditable_id' => $oldReq->id,
        'event' => 'progress_updated',
        'new_values' => ['progress' => 70],
        'created_at' => CarbonImmutable::create(2026, 3, 15, 23, 30, 0, 'America/Lima'),
    ]);

    return compact('boss', 'otherProject', 'lead', 'clientUser', 'otherClientUser', 'oldReq');
}

test('traceability report respects America/Lima half-open date range and multi-org permissions', function () {
    extract(createReportingScenario());

    $response = $this->actingAs($clientUser)->getJson(route('reports.traceability.index', [
        'date_from' => '2026-03-01',
        'date_to' => '2026-03-15',
    ]));

    $response->assertOk();
    expect($response->json('data'))->toHaveCount(1);
    expect($response->json('data.0.requirement_code'))->toBe('BOSS-REQ-001');
    expect($response->json('data.0.historical_new_progress'))->toBe(70);
    expect($response->json('data.0.open_risks_count'))->toBe(1);

    // Client cannot query another organization's project explicitly
    $this->actingAs($clientUser)->getJson(route('reports.traceability.index', [
        'project_id' => $otherProject->id,
    ]))->assertForbidden();
});

test('excel export downloads a valid xlsx file matching the exact filtered and authorized dataset', function () {
    extract(createReportingScenario());

    $filters = [
        'project_id' => $boss->id,
        'date_from' => '2026-03-01',
        'date_to' => '2026-03-15',
    ];

    $jsonResponse = $this->actingAs($clientUser)->getJson(route('reports.traceability.index', $filters));
    $jsonResponse->assertOk();
    $jsonRows = $jsonResponse->json('data');

    $exportResponse = $this->actingAs($clientUser)->get(route('reports.traceability.export', $filters));
    $exportResponse->assertOk();
    $exportResponse->assertHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    $exportResponse->assertHeader('X-Content-Type-Options', 'nosniff');

    $tempFile = tempnam(sys_get_temp_dir(), 'abytex-xlsx-test-');
    file_put_contents($tempFile, $exportResponse->getFile()->getContent());

    $reader = new Reader;
    $reader->open($tempFile);

    $sheetRows = [];
    foreach ($reader->getSheetIterator() as $sheet) {
        foreach ($sheet->getRowIterator() as $row) {
            $sheetRows[] = $row->toArray();
        }
    }
    $reader->close();
    @unlink($tempFile);

    // 1 header row + N data rows
    expect(count($sheetRows) - 1)->toBe(count($jsonRows));
    expect($sheetRows[1][2])->toBe('BOSS-REQ-001');
    expect($sheetRows[1][11])->toBe(70);

    // Unauthorized export for another project is forbidden
    $this->actingAs($clientUser)->get(route('reports.traceability.export', [
        'project_id' => $otherProject->id,
    ]))->assertForbidden();
});

test('project dashboard returns accurate KPIs and heatmap and enforces project access', function () {
    extract(createReportingScenario());

    $response = $this->actingAs($clientUser)->getJson(route('projects.dashboard', $boss));
    $response->assertOk();
    expect($response->json('data.summary.total_requirements'))->toBe(1);
    expect($response->json('data.summary.average_progress'))->toEqual(70);
    expect($response->json('data.risks.by_severity.high'))->toBe(1);
    expect($response->json('data.risks.active_heatmap.4x4'))->toBe(1);
    expect($response->json('data.recent_updates'))->toHaveCount(3);
    expect($response->json('data.generated_at'))->not->toBeNull();

    $this->actingAs($otherClientUser)->getJson(route('projects.dashboard', $boss))->assertForbidden();
});

test('project audit logs are readable by technical lead and forbidden for clients or outsiders', function () {
    extract(createReportingScenario());

    $response = $this->actingAs($lead)->getJson(route('projects.audit-logs.index', $boss));
    $response->assertOk();
    expect($response->json('data'))->toHaveCount(1);
    expect($response->json('data.0.event'))->toBe('progress_updated');

    $this->actingAs($clientUser)->getJson(route('projects.audit-logs.index', $boss))->assertForbidden();
    $this->actingAs($otherClientUser)->getJson(route('projects.audit-logs.index', $boss))->assertForbidden();
});
