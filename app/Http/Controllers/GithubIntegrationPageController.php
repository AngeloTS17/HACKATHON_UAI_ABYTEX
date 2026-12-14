<?php

namespace App\Http\Controllers;

use App\Models\GithubInstallation;
use App\Models\GithubPullRequest;
use App\Models\GithubRepository;
use App\Models\GithubWebhookEvent;
use App\Models\Organization;
use App\Models\Project;
use App\Models\User;
use App\Services\GithubService;
use App\Services\ProjectService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GithubIntegrationPageController extends Controller
{
    public function __construct(
        private readonly ProjectService $projectService,
        private readonly GithubService $githubService,
    ) {}

    public function index(Request $request): Response
    {
        /** @var User $actor */
        $actor = $request->user();

        $projects = $this->projectService
            ->visibleProjectsQuery($actor)
            ->orderBy('name')
            ->get(['id', 'code', 'name', 'provider_id', 'client_id']);

        /** @var list<int> $projectIds */
        $projectIds = $projects->pluck('id')->map(static fn (mixed $id): int => (int) $id)->all();

        $selectedProjectId = is_numeric($request->query('project_id'))
            ? (int) $request->query('project_id')
            : null;

        $filteredProjectIds = $selectedProjectId !== null && in_array($selectedProjectId, $projectIds, true)
            ? [$selectedProjectId]
            : $projectIds;

        $repositories = GithubRepository::query()
            ->whereIn('project_id', $filteredProjectIds)
            ->with(['project:id,code,name', 'installation:id,account_login,status'])
            ->withCount('pullRequests')
            ->orderBy('full_name')
            ->get();

        $repositoryIds = $repositories->pluck('id');

        $prQuery = GithubPullRequest::query()
            ->whereIn('repository_id', $repositoryIds)
            ->with([
                'repository:id,project_id,name,full_name',
                'requirements:id,code,title,status,progress',
            ])
            ->orderByDesc('github_updated_at');

        if (is_string($request->query('state')) && $request->query('state') !== '') {
            $prQuery->where('state', $request->query('state'));
        }

        if ($request->boolean('unlinked_only')) {
            $prQuery->whereDoesntHave('requirements');
        }

        $pullRequestsPaginator = $prQuery->paginate(20)->withQueryString();
        $pullRequestsPaginator->through(function (GithubPullRequest $pr) use ($actor): array {
            $formatted = $this->githubService->formatPullRequestForUser($pr, $actor);
            $formatted['requirements'] = $pr->requirements->map(static fn ($req): array => [
                'id' => $req->id,
                'code' => $req->code,
                'title' => $req->title,
                'status' => $req->status->value,
                'progress' => $req->progress,
            ])->values()->all();

            return $formatted;
        });

        $canViewInstallations = $actor->can('viewAny', GithubInstallation::class);
        $canManageInstallations = $actor->can('create', GithubInstallation::class);
        $canManageWebhooks = $actor->can('manageWebhooks', GithubInstallation::class);

        $installations = $canViewInstallations
            ? GithubInstallation::query()
                ->when(! $actor->isSuperAdmin(), fn ($q) => $q->where('organization_id', $actor->organization_id))
                ->with(['organization:id,name,type', 'connectedBy:id,name'])
                ->withCount('repositories')
                ->orderByDesc('created_at')
                ->get()
            : collect();

        $webhookEvents = $canManageWebhooks
            ? GithubWebhookEvent::query()
                ->with('repository:id,full_name,project_id')
                ->orderByDesc('received_at')
                ->orderByDesc('id')
                ->limit(30)
                ->get([
                    'id',
                    'delivery_id',
                    'repository_id',
                    'event_type',
                    'action',
                    'status',
                    'attempts',
                    'error_message',
                    'received_at',
                    'processed_at',
                ])
            : collect();

        $organizations = $canManageInstallations
            ? Organization::query()
                ->where('is_active', true)
                ->when(! $actor->isSuperAdmin(), fn ($q) => $q->where('id', $actor->organization_id))
                ->orderBy('name')
                ->get(['id', 'name', 'type'])
            : collect();

        $canManageRepositories = $projects->contains(
            static fn (Project $project): bool => $actor->can('manage', [GithubRepository::class, $project]),
        );

        return Inertia::render('integrations/github/index', [
            'projects' => $projects,
            'installations' => $installations,
            'repositories' => $repositories,
            'pullRequests' => $pullRequestsPaginator,
            'webhookEvents' => $webhookEvents,
            'organizations' => $organizations,
            'filters' => [
                'project_id' => $selectedProjectId !== null ? (string) $selectedProjectId : '',
                'state' => (string) $request->query('state', ''),
                'unlinked_only' => $request->boolean('unlinked_only'),
            ],
            'permissions' => [
                'canManageInstallations' => $canManageInstallations,
                'canManageRepositories' => $canManageRepositories,
                'canManageWebhooks' => $canManageWebhooks,
                'isClient' => $actor->isClientUser() && ! $actor->isSuperAdmin(),
            ],
        ]);
    }
}
