<?php

use App\Enums\ApprovalDecision;
use App\Enums\DeploymentEnvironment;
use App\Enums\DeploymentStatus;
use App\Enums\EvidenceType;
use App\Enums\GithubInstallationStatus;
use App\Enums\GithubPullRequestState;
use App\Enums\GithubWebhookEventStatus;
use App\Enums\OrganizationType;
use App\Enums\ProjectStatus;
use App\Enums\PullRequestLinkSource;
use App\Enums\RequirementPriority;
use App\Enums\RequirementStatus;
use App\Enums\RiskStatus;
use App\Models\AuditLog;
use App\Models\Deployment;
use App\Models\Evidence;
use App\Models\GithubInstallation;
use App\Models\GithubPullRequest;
use App\Models\GithubRepository;
use App\Models\GithubWebhookEvent;
use App\Models\Organization;
use App\Models\Project;
use App\Models\ProjectMember;
use App\Models\Requirement;
use App\Models\RequirementApproval;
use App\Models\RequirementCategory;
use App\Models\RequirementComment;
use App\Models\RequirementUpdate;
use App\Models\Risk;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\BossDemoSeeder;
use Database\Seeders\BossRequirementsSeeder;
use Database\Seeders\RequirementCategorySeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Support\Facades\Schema;

test('all 21 business tables from DATABASE_SCHEMA.md exist', function () {
    $expectedTables = [
        'organizations',
        'users',
        'roles',
        'role_user',
        'projects',
        'project_members',
        'requirement_categories',
        'requirements',
        'requirement_updates',
        'evidences',
        'risks',
        'requirement_comments',
        'audit_logs',
        'deployments',
        'deployment_requirement',
        'requirement_approvals',
        'github_installations',
        'github_repositories',
        'github_pull_requests',
        'requirement_pull_request',
        'github_webhook_events',
    ];

    foreach ($expectedTables as $table) {
        expect(Schema::hasTable($table))->toBeTrue("Missing expected table: {$table}");
    }
});

test('all 21 tables and Eloquent relations work end-to-end', function () {
    $provider = Organization::factory()->provider()->create(['name' => 'Waytech Perú']);
    $client = Organization::factory()->client()->create(['name' => 'IBR']);

    $dev = User::factory()->create(['organization_id' => $provider->id]);
    $clientUser = User::factory()->create(['organization_id' => $client->id]);

    $role = Role::factory()->create(['name' => 'Desarrollador', 'slug' => 'developer']);
    $dev->roles()->attach($role->id);
    expect($dev->roles)->toHaveCount(1);

    $project = Project::factory()->create([
        'provider_id' => $provider->id,
        'client_id' => $client->id,
        'code' => 'BOSS',
        'status' => ProjectStatus::Active,
    ]);

    ProjectMember::factory()->create([
        'project_id' => $project->id,
        'user_id' => $dev->id,
        'added_by' => $dev->id,
    ]);

    $category = RequirementCategory::factory()->create(['name' => 'Nueva funcionalidad']);

    $requirement = Requirement::query()->create([
        'project_id' => $project->id,
        'category_id' => $category->id,
        'created_by' => $dev->id,
        'assigned_to' => $dev->id,
        'code' => 'BOSS-REQ-001',
        'title' => 'Gestión de reclamos',
        'description' => 'Descripción inicial',
        'priority' => RequirementPriority::High,
        'status' => RequirementStatus::Pending,
        'progress' => 0,
    ]);

    $update = RequirementUpdate::query()->create([
        'requirement_id' => $requirement->id,
        'user_id' => $dev->id,
        'title' => 'Creación inicial',
        'description' => 'Registro inicial al 0%',
        'previous_progress' => 0,
        'new_progress' => 0,
        'previous_status' => RequirementStatus::Pending->value,
        'new_status' => RequirementStatus::Pending->value,
    ]);

    $evidence = Evidence::query()->create([
        'requirement_update_id' => $update->id,
        'uploaded_by' => $dev->id,
        'original_name' => 'captura.png',
        'file_path' => 'evidences/1/captura.png',
        'disk' => 'local',
        'mime_type' => 'image/png',
        'file_size' => 1024,
        'type' => EvidenceType::Image,
    ]);

    $risk = Risk::query()->create([
        'requirement_id' => $requirement->id,
        'reported_by' => $dev->id,
        'title' => 'Dependencia externa',
        'description' => 'API externa lenta',
        'probability' => 3,
        'impact' => 4,
        'status' => RiskStatus::Open,
    ]);

    $comment = RequirementComment::query()->create([
        'requirement_id' => $requirement->id,
        'user_id' => $dev->id,
        'content' => 'Comentario inicial',
        'is_internal' => false,
    ]);

    $auditLog = AuditLog::query()->create([
        'user_id' => $dev->id,
        'project_id' => $project->id,
        'auditable_type' => 'Requirement',
        'auditable_id' => $requirement->id,
        'event' => 'created',
        'new_values' => ['code' => 'BOSS-REQ-001'],
    ]);

    $deployment = Deployment::query()->create([
        'project_id' => $project->id,
        'created_by' => $dev->id,
        'version' => 'v1.0.0',
        'title' => 'Release inicial',
        'environment' => DeploymentEnvironment::Staging,
        'status' => DeploymentStatus::Deployed,
        'deployed_at' => now(),
    ]);

    $deployment->requirements()->attach($requirement->id, [
        'requirement_update_id' => $update->id,
        'notes' => 'Incluido en staging',
    ]);

    $approval = RequirementApproval::query()->create([
        'requirement_id' => $requirement->id,
        'deployment_id' => $deployment->id,
        'requirement_update_id' => $update->id,
        'reviewed_by' => $clientUser->id,
        'decision' => ApprovalDecision::Approved,
        'observations' => 'Conforme',
        'reviewed_at' => now(),
    ]);

    $installation = GithubInstallation::query()->create([
        'organization_id' => $provider->id,
        'github_installation_id' => 900001,
        'github_account_id' => 800001,
        'account_login' => 'waytech-demo',
        'account_type' => 'Organization',
        'connected_by' => $dev->id,
        'status' => GithubInstallationStatus::Active,
    ]);

    $repository = GithubRepository::query()->create([
        'project_id' => $project->id,
        'github_installation_id' => $installation->id,
        'github_repository_id' => 700001,
        'owner' => 'waytech-demo',
        'name' => 'boss-backend',
        'full_name' => 'waytech-demo/boss-backend',
        'html_url' => 'https://github.com/waytech-demo/boss-backend',
        'default_branch' => 'main',
        'is_private' => true,
    ]);

    $pullRequest = GithubPullRequest::query()->create([
        'repository_id' => $repository->id,
        'github_pr_id' => 600001,
        'number' => 15,
        'title' => '[BOSS-REQ-001] Implementar gestión de reclamos',
        'author_login' => 'dev-demo',
        'head_branch' => 'feature/BOSS-REQ-001',
        'base_branch' => 'main',
        'html_url' => 'https://github.com/waytech-demo/boss-backend/pull/15',
        'state' => GithubPullRequestState::Merged,
        'is_draft' => false,
        'github_created_at' => now()->subDay(),
        'github_updated_at' => now(),
        'merged_at' => now(),
    ]);

    $requirement->pullRequests()->attach($pullRequest->id, [
        'linked_by' => $dev->id,
        'link_source' => PullRequestLinkSource::Automatic->value,
    ]);

    $webhookEvent = GithubWebhookEvent::query()->create([
        'delivery_id' => 'delivery-uuid-001',
        'repository_id' => $repository->id,
        'event_type' => 'pull_request',
        'action' => 'closed',
        'payload' => ['merged' => true],
        'status' => GithubWebhookEventStatus::Processed,
        'attempts' => 1,
        'received_at' => now(),
        'processed_at' => now(),
    ]);

    expect($project->provider->type)->toBe(OrganizationType::Provider);
    expect($project->repositories)->toHaveCount(1);
    expect($repository->installation->id)->toBe($installation->id);
    expect($requirement->updates)->toHaveCount(1);
    expect($update->evidences->first()?->id)->toBe($evidence->id);
    expect($risk->score)->toBe(12);
    expect($requirement->comments->first()?->id)->toBe($comment->id);
    expect($requirement->auditLogs->first()?->id)->toBe($auditLog->id);
    expect($requirement->deployments)->toHaveCount(1);
    expect($requirement->approvals->first()?->id)->toBe($approval->id);
    expect($requirement->pullRequests->first()?->id)->toBe($pullRequest->id);
    expect($pullRequest->requirements->first()?->id)->toBe($requirement->id);
    expect($repository->webhookEvents->first()?->id)->toBe($webhookEvent->id);
});

test('seeders are idempotent and populate roles, categories, and BOSS demo data', function () {
    $this->seed([
        RoleSeeder::class,
        RequirementCategorySeeder::class,
        BossDemoSeeder::class,
        BossRequirementsSeeder::class,
    ]);

    $this->seed([
        RoleSeeder::class,
        RequirementCategorySeeder::class,
        BossDemoSeeder::class,
        BossRequirementsSeeder::class,
    ]);

    expect(Role::query()->count())->toBe(5);
    expect(RequirementCategory::query()->count())->toBe(7);
    expect(Organization::query()->whereIn('name', ['Waytech Perú', 'IBR'])->count())->toBe(2);
    expect(Project::query()->where('code', 'BOSS')->exists())->toBeTrue();
    expect(ProjectMember::query()->count())->toBe(5);
    expect(Requirement::query()->count())->toBe(5);
    expect(RequirementUpdate::query()->count())->toBe(13);
    expect(Risk::query()->count())->toBe(5);
});
