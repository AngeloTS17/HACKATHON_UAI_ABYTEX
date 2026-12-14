<?php

use App\Enums\RequirementPriority;
use App\Enums\RequirementStatus;
use App\Enums\RiskStatus;
use App\Enums\RoleSlug;
use App\Models\AuditLog;
use App\Models\Evidence;
use App\Models\Organization;
use App\Models\Project;
use App\Models\ProjectMember;
use App\Models\Requirement;
use App\Models\RequirementCategory;
use App\Models\RequirementUpdate;
use App\Models\Risk;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RequirementCategorySeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('local');
    $this->seed([RoleSeeder::class, RequirementCategorySeeder::class]);
});

function createProjectScenario(): array
{
    $waytech = Organization::factory()->provider()->create(['name' => 'Waytech Perú']);
    $ibr = Organization::factory()->client()->create(['name' => 'IBR']);
    $outsiderOrg = Organization::factory()->client()->create(['name' => 'Otra Empresa']);

    $lead = User::factory()->create(['organization_id' => $waytech->id]);
    $dev = User::factory()->create(['organization_id' => $waytech->id]);
    $client = User::factory()->create(['organization_id' => $ibr->id]);
    $outsider = User::factory()->create(['organization_id' => $outsiderOrg->id]);

    $lead->roles()->attach(Role::query()->where('slug', RoleSlug::TechnicalLead->value)->firstOrFail()->id);
    $dev->roles()->attach(Role::query()->where('slug', RoleSlug::Developer->value)->firstOrFail()->id);
    $client->roles()->attach(Role::query()->where('slug', RoleSlug::Client->value)->firstOrFail()->id);
    $outsider->roles()->attach(Role::query()->where('slug', RoleSlug::Client->value)->firstOrFail()->id);

    $project = Project::factory()->create([
        'provider_id' => $waytech->id,
        'client_id' => $ibr->id,
        'code' => 'BOSS',
    ]);

    foreach ([$lead, $dev, $client] as $member) {
        ProjectMember::factory()->create([
            'project_id' => $project->id,
            'user_id' => $member->id,
            'added_by' => $lead->id,
            'is_active' => true,
        ]);
    }

    $category = RequirementCategory::query()->firstOrFail();

    return compact('project', 'lead', 'dev', 'client', 'outsider', 'category');
}

test('creates requirement with sequential code, initial 0% update, image and video evidences, and audit log', function () {
    extract(createProjectScenario());

    $pngBytes = (string) base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=');
    $image = UploadedFile::fake()->createWithContent('mockup.png', $pngBytes);
    $video = UploadedFile::fake()->create('demo.mp4', 500, 'video/mp4');

    $response = $this->actingAs($lead)->post(route('projects.requirements.store', $project), [
        'category_id' => $category->id,
        'assigned_to' => $dev->id,
        'title' => 'Módulo de reclamos',
        'description' => 'Registrar y consultar reclamos de clientes.',
        'priority' => RequirementPriority::High->value,
        'evidences' => [$image, $video],
        'evidence_descriptions' => ['Captura inicial', 'Video de flujo esperado'],
    ], ['Accept' => 'application/json']);

    $response->assertCreated();
    expect($response->json('data.code'))->toBe('BOSS-REQ-001');
    expect($response->json('data.status'))->toBe(RequirementStatus::Pending->value);
    expect($response->json('data.progress'))->toBe(0);
    expect($response->json('data.updates'))->toHaveCount(1);
    expect($response->json('data.updates.0.evidences'))->toHaveCount(2);

    $secondResponse = $this->actingAs($client)->postJson(route('projects.requirements.store', $project), [
        'category_id' => $category->id,
        'title' => 'Segundo requerimiento',
        'description' => 'Propuesto por el cliente.',
    ]);

    $secondResponse->assertCreated();
    expect($secondResponse->json('data.code'))->toBe('BOSS-REQ-002');

    expect(AuditLog::query()->where('auditable_type', 'Requirement')->where('event', 'created')->count())->toBe(2);
});

test('progress updates preserve history, validate 0-100 bounds, and enforce status transitions', function () {
    extract(createProjectScenario());

    $requirement = $this->actingAs($lead)->postJson(route('projects.requirements.store', $project), [
        'category_id' => $category->id,
        'assigned_to' => $dev->id,
        'title' => 'Reporte mensual',
        'description' => 'Generar reporte mensual.',
    ])->json('data.id');

    $this->actingAs($dev)->postJson(route('requirements.updates.store', $requirement), [
        'title' => 'Inválido negativo',
        'description' => 'No debe pasar',
        'new_progress' => -1,
    ])->assertUnprocessable()->assertJsonValidationErrors(['new_progress']);

    $this->actingAs($dev)->postJson(route('requirements.updates.store', $requirement), [
        'title' => 'Inválido mayor a 100',
        'description' => 'No debe pasar',
        'new_progress' => 101,
    ])->assertUnprocessable()->assertJsonValidationErrors(['new_progress']);

    $this->actingAs($dev)->postJson(route('requirements.updates.store', $requirement), [
        'title' => 'Salto inválido de estado',
        'description' => 'No puede pasar directo a deployed',
        'new_progress' => 50,
        'new_status' => RequirementStatus::Deployed->value,
    ])->assertUnprocessable()->assertJsonValidationErrors(['new_status']);

    $this->actingAs($dev)->postJson(route('requirements.updates.store', $requirement), [
        'title' => 'Inicio de implementación',
        'description' => 'API y validaciones base',
        'new_progress' => 45,
        'new_status' => RequirementStatus::InProgress->value,
    ])->assertCreated();

    $this->actingAs($dev)->postJson(route('requirements.updates.store', $requirement), [
        'title' => 'Corrección de alcance',
        'description' => 'Ajuste por hallazgo técnico',
        'new_progress' => 35,
        'new_status' => RequirementStatus::InProgress->value,
    ])->assertCreated();

    $model = Requirement::query()->findOrFail($requirement);
    expect($model->progress)->toBe(35);
    expect($model->status)->toBe(RequirementStatus::InProgress);

    $updates = RequirementUpdate::query()
        ->where('requirement_id', $requirement)
        ->orderBy('id')
        ->get();

    expect($updates)->toHaveCount(3);
    expect($updates[0]->new_progress)->toBe(0);
    expect($updates[1]->previous_progress)->toBe(0);
    expect($updates[1]->new_progress)->toBe(45);
    expect($updates[2]->previous_progress)->toBe(45);
    expect($updates[2]->new_progress)->toBe(35);
});

test('private evidences can be downloaded only by authorized project members and disallow executable files', function () {
    extract(createProjectScenario());

    $badFile = UploadedFile::fake()->create('shell.php', 10, 'application/x-php');

    $this->actingAs($lead)->post(route('projects.requirements.store', $project), [
        'category_id' => $category->id,
        'title' => 'Prueba archivo prohibido',
        'description' => 'Debe rechazar PHP',
        'evidences' => [$badFile],
    ], ['Accept' => 'application/json'])->assertUnprocessable();

    $pngBytes = (string) base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=');
    $image = UploadedFile::fake()->createWithContent('evidencia.png', $pngBytes);
    $created = $this->actingAs($lead)->post(route('projects.requirements.store', $project), [
        'category_id' => $category->id,
        'title' => 'Con evidencia privada',
        'description' => 'Archivo protegido',
        'evidences' => [$image],
    ], ['Accept' => 'application/json'])->assertCreated();

    $evidenceId = $created->json('data.updates.0.evidences.0.id');
    $evidence = Evidence::query()->findOrFail($evidenceId);
    Storage::disk('local')->assertExists($evidence->file_path);

    $this->actingAs($client)
        ->get(route('evidences.download', $evidence))
        ->assertOk()
        ->assertHeader('X-Content-Type-Options', 'nosniff');

    $this->actingAs($outsider)
        ->get(route('evidences.download', $evidence))
        ->assertForbidden();
});

test('risks validate bounds, preserve audit history, and survive requirement closure and reopening', function () {
    extract(createProjectScenario());

    $requirementId = $this->actingAs($lead)->postJson(route('projects.requirements.store', $project), [
        'category_id' => $category->id,
        'assigned_to' => $dev->id,
        'title' => 'Integración crítica',
        'description' => 'Con riesgos y cierre.',
    ])->json('data.id');

    $this->actingAs($dev)->postJson(route('requirements.risks.store', $requirementId), [
        'title' => 'Riesgo inválido',
        'description' => 'Probabilidad fuera de rango',
        'probability' => 6,
        'impact' => 3,
    ])->assertUnprocessable()->assertJsonValidationErrors(['probability']);

    $riskResponse = $this->actingAs($dev)->postJson(route('requirements.risks.store', $requirementId), [
        'title' => 'Caída de servicio externo',
        'description' => 'Posible timeout en hora punta',
        'probability' => 4,
        'impact' => 5,
        'mitigation_plan' => 'Implementar reintentos con backoff',
    ])->assertCreated();

    $riskId = $riskResponse->json('data.id');

    $this->actingAs($dev)->patchJson(route('risks.update', $riskId), [
        'status' => RiskStatus::Mitigated->value,
        'probability' => 2,
    ])->assertOk();

    $risk = Risk::query()->findOrFail($riskId);
    expect($risk->status)->toBe(RiskStatus::Mitigated);
    expect($risk->resolved_at)->not->toBeNull();
    expect($risk->score)->toBe(10);

    // Cannot close below 100%
    $this->actingAs($lead)->postJson(route('requirements.close', $requirementId), [
        'closure_notes' => 'Intento prematuro',
    ])->assertUnprocessable()->assertJsonValidationErrors(['progress']);

    // Advance to 100%
    $this->actingAs($dev)->postJson(route('requirements.updates.store', $requirementId), [
        'title' => 'Desarrollo completo',
        'description' => 'Listo al 100%',
        'new_progress' => 100,
        'new_status' => RequirementStatus::InProgress->value,
    ])->assertCreated();

    // Client and developer cannot close; technical lead can
    $this->actingAs($client)->postJson(route('requirements.close', $requirementId))->assertForbidden();
    $this->actingAs($dev)->postJson(route('requirements.close', $requirementId))->assertForbidden();

    $this->actingAs($lead)->postJson(route('requirements.close', $requirementId), [
        'closure_notes' => 'Validado y cerrado formalmente.',
    ])->assertOk();

    $closedRequirement = Requirement::query()->findOrFail($requirementId);
    expect($closedRequirement->status)->toBe(RequirementStatus::Closed);
    expect($closedRequirement->closed_by)->toBe($lead->id);
    expect($closedRequirement->closed_at)->not->toBeNull();

    // Risk is preserved after closure
    expect(Risk::query()->where('requirement_id', $requirementId)->count())->toBe(1);

    // Reopen requirement preserves history and clears current closure fields
    $this->actingAs($lead)->postJson(route('requirements.reopen', $requirementId), [
        'reason' => 'Cliente solicitó ajuste menor.',
        'new_status' => RequirementStatus::InProgress->value,
        'new_progress' => 90,
    ])->assertOk();

    $reopened = Requirement::query()->findOrFail($requirementId);
    expect($reopened->status)->toBe(RequirementStatus::InProgress);
    expect($reopened->progress)->toBe(90);
    expect($reopened->closed_at)->toBeNull();
    expect($reopened->closed_by)->toBeNull();
    expect(RequirementUpdate::query()->where('requirement_id', $requirementId)->count())->toBe(4);
    expect(Risk::query()->where('requirement_id', $requirementId)->count())->toBe(1);
    expect(AuditLog::query()->where('auditable_type', 'Requirement')->where('auditable_id', $requirementId)->whereIn('event', ['closed', 'reopened'])->count())->toBe(2);
    expect(AuditLog::query()->where('auditable_type', 'Risk')->where('auditable_id', $riskId)->count())->toBe(2);
});

test('client cannot record technical updates or create risks', function () {
    extract(createProjectScenario());

    $requirementId = $this->actingAs($lead)->postJson(route('projects.requirements.store', $project), [
        'category_id' => $category->id,
        'title' => 'Consulta cliente',
        'description' => 'Solo lectura técnica para cliente.',
    ])->json('data.id');

    $this->actingAs($client)->getJson(route('requirements.show', $requirementId))->assertOk();

    $this->actingAs($client)->postJson(route('requirements.updates.store', $requirementId), [
        'title' => 'Intento cliente',
        'description' => 'No autorizado',
        'new_progress' => 50,
    ])->assertForbidden();

    $this->actingAs($client)->postJson(route('requirements.risks.store', $requirementId), [
        'title' => 'Riesgo cliente',
        'description' => 'No autorizado',
        'probability' => 3,
        'impact' => 3,
    ])->assertForbidden();

    $this->actingAs($outsider)->getJson(route('requirements.show', $requirementId))->assertForbidden();
});
