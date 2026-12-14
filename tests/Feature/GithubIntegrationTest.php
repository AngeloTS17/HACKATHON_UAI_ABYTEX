<?php

use App\Enums\GithubInstallationStatus;
use App\Enums\GithubPullRequestState;
use App\Enums\GithubWebhookEventStatus;
use App\Enums\PullRequestLinkSource;
use App\Enums\RequirementPriority;
use App\Enums\RequirementStatus;
use App\Enums\RoleSlug;
use App\Models\GithubInstallation;
use App\Models\GithubPullRequest;
use App\Models\GithubRepository;
use App\Models\GithubWebhookEvent;
use App\Models\Organization;
use App\Models\Project;
use App\Models\ProjectMember;
use App\Models\Requirement;
use App\Models\RequirementCategory;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RequirementCategorySeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Support\Facades\DB;

beforeEach(function () {
    config()->set('services.github.webhook_secret', 'test-webhook-secret-key');
    $this->seed([RoleSeeder::class, RequirementCategorySeeder::class]);
});

function createGithubScenario(): array
{
    $waytech = Organization::factory()->provider()->create(['name' => 'Waytech Perú']);
    $ibr = Organization::factory()->client()->create(['name' => 'IBR']);
    $otherClient = Organization::factory()->client()->create(['name' => 'Otra Empresa']);

    $manager = User::factory()->create(['organization_id' => $waytech->id]);
    $dev = User::factory()->create(['organization_id' => $waytech->id]);
    $clientUser = User::factory()->create(['organization_id' => $ibr->id]);

    $manager->roles()->attach(Role::query()->where('slug', RoleSlug::Manager->value)->firstOrFail()->id);
    $dev->roles()->attach(Role::query()->where('slug', RoleSlug::Developer->value)->firstOrFail()->id);
    $clientUser->roles()->attach(Role::query()->where('slug', RoleSlug::Client->value)->firstOrFail()->id);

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

    foreach ([$manager, $dev, $clientUser] as $member) {
        ProjectMember::factory()->create([
            'project_id' => $boss->id,
            'user_id' => $member->id,
            'added_by' => $manager->id,
            'is_active' => true,
        ]);
    }

    ProjectMember::factory()->create([
        'project_id' => $otherProject->id,
        'user_id' => $manager->id,
        'added_by' => $manager->id,
        'is_active' => true,
    ]);

    $category = RequirementCategory::query()->firstOrFail();

    $req1 = Requirement::query()->create([
        'project_id' => $boss->id,
        'category_id' => $category->id,
        'created_by' => $manager->id,
        'code' => 'BOSS-REQ-001',
        'title' => 'Gestión de reclamos',
        'description' => 'Req 1',
        'priority' => RequirementPriority::High,
        'status' => RequirementStatus::InProgress,
        'progress' => 40,
    ]);

    $req2 = Requirement::query()->create([
        'project_id' => $boss->id,
        'category_id' => $category->id,
        'created_by' => $manager->id,
        'code' => 'BOSS-REQ-002',
        'title' => 'Notificaciones',
        'description' => 'Req 2',
        'priority' => RequirementPriority::Medium,
        'status' => RequirementStatus::InProgress,
        'progress' => 20,
    ]);

    $otherReq = Requirement::query()->create([
        'project_id' => $otherProject->id,
        'category_id' => $category->id,
        'created_by' => $manager->id,
        'code' => 'OTHER-REQ-001',
        'title' => 'Req de otro proyecto',
        'description' => 'No debe vincularse desde repo BOSS',
        'priority' => RequirementPriority::Low,
        'status' => RequirementStatus::Pending,
        'progress' => 0,
    ]);

    $installation = GithubInstallation::query()->create([
        'organization_id' => $waytech->id,
        'github_installation_id' => 910001,
        'github_account_id' => 810001,
        'account_login' => 'waytech-demo',
        'account_type' => 'Organization',
        'connected_by' => $manager->id,
        'status' => GithubInstallationStatus::Active,
    ]);

    $backendRepo = GithubRepository::query()->create([
        'project_id' => $boss->id,
        'github_installation_id' => $installation->id,
        'github_repository_id' => 710001,
        'owner' => 'waytech-demo',
        'name' => 'boss-backend',
        'full_name' => 'waytech-demo/boss-backend',
        'html_url' => 'https://github.com/waytech-demo/boss-backend',
        'default_branch' => 'main',
        'is_private' => true,
        'is_active' => true,
    ]);

    $frontendRepo = GithubRepository::query()->create([
        'project_id' => $boss->id,
        'github_installation_id' => $installation->id,
        'github_repository_id' => 710002,
        'owner' => 'waytech-demo',
        'name' => 'boss-frontend',
        'full_name' => 'waytech-demo/boss-frontend',
        'html_url' => 'https://github.com/waytech-demo/boss-frontend',
        'default_branch' => 'main',
        'is_private' => true,
        'is_active' => true,
    ]);

    $otherRepo = GithubRepository::query()->create([
        'project_id' => $otherProject->id,
        'github_installation_id' => $installation->id,
        'github_repository_id' => 710003,
        'owner' => 'waytech-demo',
        'name' => 'other-service',
        'full_name' => 'waytech-demo/other-service',
        'html_url' => 'https://github.com/waytech-demo/other-service',
        'default_branch' => 'main',
        'is_private' => true,
        'is_active' => true,
    ]);

    return compact(
        'waytech',
        'boss',
        'otherProject',
        'manager',
        'dev',
        'clientUser',
        'req1',
        'req2',
        'otherReq',
        'installation',
        'backendRepo',
        'frontendRepo',
        'otherRepo',
    );
}

function sendSignedGithubWebhook($test, string $deliveryId, string $eventType, array $payload, ?string $secretOverride = null)
{
    $rawBody = json_encode($payload, JSON_THROW_ON_ERROR);
    $secret = $secretOverride ?? (string) config('services.github.webhook_secret');
    $signature = 'sha256='.hash_hmac('sha256', $rawBody, $secret);

    return $test->call(
        'POST',
        route('api.webhooks.github'),
        [],
        [],
        [],
        [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_ACCEPT' => 'application/json',
            'HTTP_X_GITHUB_DELIVERY' => $deliveryId,
            'HTTP_X_GITHUB_EVENT' => $eventType,
            'HTTP_X_HUB_SIGNATURE_256' => $signature,
        ],
        $rawBody,
    );
}

test('rejects webhook with invalid or missing signature', function () {
    $payload = ['action' => 'opened'];

    sendSignedGithubWebhook($this, 'delivery-invalid-1', 'pull_request', $payload, 'wrong-secret')
        ->assertUnauthorized();

    $this->postJson(route('api.webhooks.github'), $payload)
        ->assertUnauthorized();
});

test('processes valid pull_request webhook, links multiple project requirements, deduplicates deliveries, and never auto-completes on merge', function () {
    extract(createGithubScenario());

    $openedPayload = [
        'action' => 'opened',
        'repository' => ['id' => $backendRepo->github_repository_id],
        'pull_request' => [
            'id' => 610001,
            'number' => 15,
            'title' => '[BOSS-REQ-001] Implementar reclamos',
            'body' => 'También cubre BOSS-REQ-002 e ignora OTHER-REQ-001',
            'state' => 'open',
            'merged' => false,
            'draft' => false,
            'html_url' => 'https://github.com/waytech-demo/boss-backend/pull/15',
            'user' => ['id' => 5001, 'login' => 'dev-demo'],
            'head' => ['ref' => 'feature/BOSS-REQ-001-reclamos', 'sha' => 'abc123'],
            'base' => ['ref' => 'main'],
            'created_at' => '2026-04-17T10:00:00Z',
            'updated_at' => '2026-04-17T10:05:00Z',
        ],
    ];

    sendSignedGithubWebhook($this, 'delivery-pr-15-open', 'pull_request', $openedPayload)
        ->assertAccepted();

    // Duplicate delivery is ignored without duplicating PR or links
    sendSignedGithubWebhook($this, 'delivery-pr-15-open', 'pull_request', $openedPayload)
        ->assertOk()
        ->assertJson(['status' => 'duplicate']);

    expect(GithubPullRequest::query()->count())->toBe(1);
    expect($req1->pullRequests()->count())->toBe(1);
    expect($req2->pullRequests()->count())->toBe(1);
    expect($otherReq->pullRequests()->count())->toBe(0);

    // Same PR number #15 in frontend repo is stored as a distinct PR
    $frontendPayload = $openedPayload;
    $frontendPayload['repository'] = ['id' => $frontendRepo->github_repository_id];
    $frontendPayload['pull_request']['id'] = 610002;
    $frontendPayload['pull_request']['html_url'] = 'https://github.com/waytech-demo/boss-frontend/pull/15';

    sendSignedGithubWebhook($this, 'delivery-fe-pr-15-open', 'pull_request', $frontendPayload)
        ->assertAccepted();

    expect(GithubPullRequest::query()->count())->toBe(2);
    expect($req1->pullRequests()->count())->toBe(2);

    // Merge backend PR #15 -> normalizes to merged, NEVER changes requirement progress/status!
    $mergedPayload = $openedPayload;
    $mergedPayload['action'] = 'closed';
    $mergedPayload['pull_request']['state'] = 'closed';
    $mergedPayload['pull_request']['merged'] = true;
    $mergedPayload['pull_request']['merged_at'] = '2026-04-17T12:00:00Z';
    $mergedPayload['pull_request']['closed_at'] = '2026-04-17T12:00:00Z';
    $mergedPayload['pull_request']['updated_at'] = '2026-04-17T12:00:00Z';

    sendSignedGithubWebhook($this, 'delivery-pr-15-merge', 'pull_request', $mergedPayload)
        ->assertAccepted();

    $pr = GithubPullRequest::query()->where('github_pr_id', 610001)->firstOrFail();
    expect($pr->state)->toBe(GithubPullRequestState::Merged);

    $req1->refresh();
    expect($req1->progress)->toBe(40);
    expect($req1->status)->toBe(RequirementStatus::InProgress);
    expect($req1->closed_at)->toBeNull();

    // Out-of-order older delivery does NOT regress merged state back to open
    $olderPayload = $openedPayload;
    $olderPayload['pull_request']['updated_at'] = '2026-04-17T11:00:00Z';
    sendSignedGithubWebhook($this, 'delivery-pr-15-stale', 'pull_request', $olderPayload)
        ->assertAccepted();

    expect($pr->fresh()->state)->toBe(GithubPullRequestState::Merged);

    // Technical integration indicator is 1/2 merged = 50%, separate from functional progress (40%)
    $clientResponse = $this->actingAs($clientUser)
        ->getJson(route('requirements.pull-requests.index', $req1))
        ->assertOk();

    expect($clientResponse->json('technical_integration.merged_prs'))->toBe(1);
    expect($clientResponse->json('technical_integration.total_prs'))->toBe(2);
    expect($clientResponse->json('technical_integration.percentage'))->toEqual(50);
    expect($clientResponse->json('functional_progress'))->toBe(40);

    // Client does NOT receive private GitHub metadata (body, head_sha, head_branch, html_url)
    expect($clientResponse->json('data.0'))->not->toHaveKeys(['body', 'head_sha', 'head_branch', 'html_url']);

    // Client cannot access webhook events inbox
    $this->actingAs($clientUser)->getJson(route('github.webhook-events.index'))->assertForbidden();
});

test('manual PR linking validates same project, preserves manual source, and supports controlled retry and revocation', function () {
    extract(createGithubScenario());

    $unlinkedBossPr = GithubPullRequest::query()->create([
        'repository_id' => $backendRepo->id,
        'github_pr_id' => 620001,
        'number' => 20,
        'title' => 'Refactor interno sin código',
        'author_login' => 'dev-demo',
        'head_branch' => 'chore/refactor',
        'base_branch' => 'main',
        'html_url' => 'https://github.com/waytech-demo/boss-backend/pull/20',
        'state' => GithubPullRequestState::Open,
        'is_draft' => false,
        'github_created_at' => now()->subHour(),
        'github_updated_at' => now()->subMinutes(10),
    ]);

    $otherProjectPr = GithubPullRequest::query()->create([
        'repository_id' => $otherRepo->id,
        'github_pr_id' => 620002,
        'number' => 1,
        'title' => 'PR de otro proyecto',
        'author_login' => 'dev-demo',
        'head_branch' => 'feature/other',
        'base_branch' => 'main',
        'html_url' => 'https://github.com/waytech-demo/other-service/pull/1',
        'state' => GithubPullRequestState::Open,
        'is_draft' => false,
        'github_created_at' => now()->subHour(),
        'github_updated_at' => now()->subMinutes(10),
    ]);

    // Reject cross-project PR link
    $this->actingAs($dev)
        ->postJson(route('requirements.pull-requests.store', $req1), [
            'pull_request_id' => $otherProjectPr->id,
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['pull_request_id']);

    // Manual link within same project succeeds
    $this->actingAs($dev)
        ->postJson(route('requirements.pull-requests.store', $req1), [
            'pull_request_id' => $unlinkedBossPr->id,
        ])
        ->assertCreated();

    // Subsequent automatic webhook mentioning BOSS-REQ-001 preserves manual link_source
    sendSignedGithubWebhook($this, 'delivery-pr-20-edit', 'pull_request', [
        'action' => 'edited',
        'repository' => ['id' => $backendRepo->github_repository_id],
        'pull_request' => [
            'id' => 620001,
            'number' => 20,
            'title' => '[BOSS-REQ-001] Refactor interno',
            'state' => 'open',
            'merged' => false,
            'draft' => false,
            'html_url' => 'https://github.com/waytech-demo/boss-backend/pull/20',
            'user' => ['id' => 5001, 'login' => 'dev-demo'],
            'head' => ['ref' => 'chore/refactor', 'sha' => 'def456'],
            'base' => ['ref' => 'main'],
            'created_at' => now()->subHour()->toIso8601String(),
            'updated_at' => now()->toIso8601String(),
        ],
    ])->assertAccepted();

    $pivotSource = DB::table('requirement_pull_request')
        ->where('requirement_id', $req1->id)
        ->where('pull_request_id', $unlinkedBossPr->id)
        ->value('link_source');

    expect($pivotSource)->toBe(PullRequestLinkSource::Manual->value);

    // Controlled retry of a failed webhook event succeeds
    $failedEvent = GithubWebhookEvent::query()->create([
        'delivery_id' => 'delivery-failed-retry-1',
        'repository_id' => $backendRepo->id,
        'event_type' => 'pull_request',
        'action' => 'synchronize',
        'payload' => [
            'action' => 'synchronize',
            'repository' => ['id' => $backendRepo->github_repository_id],
            'pull_request' => [
                'id' => 620001,
                'number' => 20,
                'title' => '[BOSS-REQ-001] Refactor interno',
                'state' => 'open',
                'merged' => false,
                'draft' => false,
                'html_url' => 'https://github.com/waytech-demo/boss-backend/pull/20',
                'user' => ['id' => 5001, 'login' => 'dev-demo'],
                'head' => ['ref' => 'chore/refactor', 'sha' => 'newsha999'],
                'base' => ['ref' => 'main'],
                'created_at' => now()->subHour()->toIso8601String(),
                'updated_at' => now()->addMinute()->toIso8601String(),
            ],
        ],
        'status' => GithubWebhookEventStatus::Failed,
        'attempts' => 1,
        'error_message' => 'Simulated transient failure',
        'received_at' => now()->subMinutes(5),
    ]);

    $this->actingAs($manager)
        ->postJson(route('github.webhook-events.retry', $failedEvent))
        ->assertAccepted();

    expect($failedEvent->fresh()->status)->toBe(GithubWebhookEventStatus::Processed);

    // Revoking installation preserves PR history and blocks future webhook syncs
    sendSignedGithubWebhook($this, 'delivery-install-revoked', 'installation', [
        'action' => 'deleted',
        'installation' => ['id' => $installation->github_installation_id],
    ])->assertAccepted();

    expect($installation->fresh()->status)->toBe(GithubInstallationStatus::Revoked);
    expect($backendRepo->fresh()->is_active)->toBeFalse();
    expect(GithubPullRequest::query()->where('id', $unlinkedBossPr->id)->exists())->toBeTrue();

    sendSignedGithubWebhook($this, 'delivery-after-revoke', 'pull_request', [
        'action' => 'opened',
        'repository' => ['id' => $backendRepo->github_repository_id],
        'pull_request' => [
            'id' => 699999,
            'number' => 99,
            'title' => '[BOSS-REQ-001] Should be ignored',
            'state' => 'open',
            'merged' => false,
            'draft' => false,
            'html_url' => 'https://github.com/waytech-demo/boss-backend/pull/99',
            'user' => ['id' => 5001, 'login' => 'dev-demo'],
            'head' => ['ref' => 'feature/ignored', 'sha' => 'xxx'],
            'base' => ['ref' => 'main'],
            'created_at' => now()->toIso8601String(),
            'updated_at' => now()->toIso8601String(),
        ],
    ])->assertAccepted();

    expect(GithubPullRequest::query()->where('github_pr_id', 699999)->exists())->toBeFalse();
    expect(
        GithubWebhookEvent::query()->where('delivery_id', 'delivery-after-revoke')->value('status'),
    )->toBe(GithubWebhookEventStatus::Ignored);
});
