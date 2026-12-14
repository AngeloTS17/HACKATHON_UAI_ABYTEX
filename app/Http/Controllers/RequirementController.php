<?php

namespace App\Http\Controllers;

use App\Http\Requests\Requirements\CloseRequirementRequest;
use App\Http\Requests\Requirements\ReopenRequirementRequest;
use App\Http\Requests\Requirements\StoreRequirementRequest;
use App\Http\Requests\Requirements\UpdateRequirementRequest;
use App\Models\GithubPullRequest;
use App\Models\Project;
use App\Models\Requirement;
use App\Models\RequirementCategory;
use App\Models\Risk;
use App\Models\User;
use App\Services\AuditService;
use App\Services\GithubService;
use App\Services\ProjectService;
use App\Services\RequirementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class RequirementController extends Controller
{
    public function __construct(
        private readonly RequirementService $requirementService,
        private readonly ProjectService $projectService,
        private readonly AuditService $auditService,
        private readonly GithubService $githubService,
    ) {}

    public function catalog(Request $request): Response
    {
        /** @var User $actor */
        $actor = $request->user();

        $projects = $this->projectService
            ->visibleProjectsQuery($actor)
            ->orderBy('name')
            ->get(['id', 'code', 'name', 'provider_id', 'client_id']);

        /** @var list<int> $projectIds */
        $projectIds = $projects->pluck('id')->map(static fn (mixed $id): int => (int) $id)->all();

        $query = Requirement::query()
            ->whereIn('project_id', $projectIds)
            ->with(['project:id,code,name', 'category:id,name,color', 'creator:id,name', 'assignee:id,name'])
            ->withCount(['updates', 'risks'])
            ->orderByDesc('created_at')
            ->orderByDesc('id');

        if (is_numeric($request->query('project_id'))) {
            $projectId = (int) $request->query('project_id');
            if (in_array($projectId, $projectIds, true)) {
                $query->where('project_id', $projectId);
            }
        }

        if (is_string($request->query('status')) && $request->query('status') !== '') {
            $query->where('status', $request->query('status'));
        }

        if (is_string($request->query('priority')) && $request->query('priority') !== '') {
            $query->where('priority', $request->query('priority'));
        }

        if (is_string($request->query('search')) && trim($request->query('search')) !== '') {
            $term = '%'.trim($request->query('search')).'%';
            $query->where(function ($sub) use ($term): void {
                $sub->where('code', 'like', $term)->orWhere('title', 'like', $term);
            });
        }

        return Inertia::render('requirements/index', [
            'requirements' => $query->paginate(15)->withQueryString(),
            'projects' => $projects,
            'filters' => [
                'project_id' => (string) $request->query('project_id', ''),
                'status' => (string) $request->query('status', ''),
                'priority' => (string) $request->query('priority', ''),
                'search' => (string) $request->query('search', ''),
            ],
            'canCreate' => $projects->isNotEmpty(),
        ]);
    }

    public function create(Request $request): Response
    {
        /** @var User $actor */
        $actor = $request->user();

        $projects = $this->projectService
            ->visibleProjectsQuery($actor)
            ->with([
                'projectMembers' => fn ($q) => $q->where('is_active', true)->with('user:id,name,email,organization_id,is_active'),
            ])
            ->orderBy('name')
            ->get();

        $categories = RequirementCategory::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get();

        return Inertia::render('requirements/create', [
            'projects' => $projects,
            'categories' => $categories,
            'defaultProjectId' => is_numeric($request->query('project_id'))
                ? (int) $request->query('project_id')
                : $projects->first()?->id,
        ]);
    }

    public function index(Request $request, Project $project): JsonResponse
    {
        Gate::authorize('viewAny', [Requirement::class, $project]);

        $query = $project->requirements()
            ->with(['category:id,name,color', 'creator:id,name', 'assignee:id,name'])
            ->withCount(['updates', 'risks'])
            ->orderByDesc('created_at')
            ->orderByDesc('id');

        if (is_string($request->query('status')) && $request->query('status') !== '') {
            $query->where('status', $request->query('status'));
        }

        if (is_string($request->query('priority')) && $request->query('priority') !== '') {
            $query->where('priority', $request->query('priority'));
        }

        if (is_numeric($request->query('assigned_to'))) {
            $query->where('assigned_to', (int) $request->query('assigned_to'));
        }

        if (is_numeric($request->query('category_id'))) {
            $query->where('category_id', (int) $request->query('category_id'));
        }

        return response()->json($query->paginate(15));
    }

    public function store(StoreRequirementRequest $request, Project $project): JsonResponse|RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $rawFiles = $request->file('evidences', []);
        /** @var list<UploadedFile> $files */
        $files = is_array($rawFiles) ? array_values($rawFiles) : [];

        /** @var list<string|null> $descriptions */
        $descriptions = is_array($request->input('evidence_descriptions'))
            ? array_values($request->input('evidence_descriptions'))
            : [];

        $requirement = $this->requirementService->createRequirement(
            $project,
            $actor,
            $request->validated(),
            $files,
            $descriptions,
        );

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $requirement], 201);
        }

        return redirect()
            ->route('requirements.show', $requirement)
            ->with('success', "Requerimiento {$requirement->code} creado correctamente.");
    }

    public function show(Request $request, Requirement $requirement): JsonResponse|Response
    {
        Gate::authorize('view', $requirement);

        /** @var User $actor */
        $actor = $request->user();

        $requirement->load([
            'project:id,code,name,provider_id,client_id',
            'category:id,name,color',
            'creator:id,name,email',
            'assignee:id,name,email',
            'closedByUser:id,name,email',
            'updates' => fn ($query) => $query->with(['user:id,name', 'evidences'])->orderByDesc('created_at')->orderByDesc('id'),
            'risks' => fn ($query) => $query->with(['reporter:id,name', 'assignee:id,name'])->orderByDesc('created_at'),
            'pullRequests.repository:id,name,full_name',
        ]);

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $requirement]);
        }

        $linkedPrIds = $requirement->pullRequests->pluck('id');
        $canUpdate = $actor->can('update', $requirement);

        $availablePullRequests = $canUpdate
            ? GithubPullRequest::query()
                ->whereHas('repository', fn ($q) => $q->where('project_id', $requirement->project_id))
                ->whereNotIn('id', $linkedPrIds)
                ->with('repository:id,name,full_name')
                ->orderByDesc('github_updated_at')
                ->limit(50)
                ->get()
                ->map(fn (GithubPullRequest $pr): array => $this->githubService->formatPullRequestForUser($pr, $actor))
                ->values()
            : collect();

        return Inertia::render('requirements/show', [
            'requirement' => $requirement,
            'pullRequests' => $requirement->pullRequests
                ->map(fn (GithubPullRequest $pr): array => $this->githubService->formatPullRequestForUser($pr, $actor))
                ->values(),
            'technicalIntegration' => $this->githubService->calculateTechnicalIntegration($requirement),
            'availablePullRequests' => $availablePullRequests,
            'permissions' => [
                'canUpdate' => $canUpdate,
                'canRecordUpdate' => $actor->can('recordUpdate', $requirement),
                'canCreateRisk' => $actor->can('create', [Risk::class, $requirement]),
                'canClose' => $actor->can('close', $requirement),
                'canReopen' => $actor->can('reopen', $requirement),
            ],
        ]);
    }

    public function createUpdate(Requirement $requirement): Response
    {
        Gate::authorize('recordUpdate', $requirement);

        $requirement->load(['project:id,code,name', 'category:id,name,color']);

        return Inertia::render('requirements/updates/create', [
            'requirement' => $requirement,
        ]);
    }

    public function createRisk(Requirement $requirement): Response
    {
        Gate::authorize('create', [Risk::class, $requirement]);

        $requirement->load([
            'project:id,code,name',
            'project.projectMembers' => fn ($q) => $q->where('is_active', true)->with('user:id,name,email'),
        ]);

        return Inertia::render('requirements/risks/create', [
            'requirement' => $requirement,
        ]);
    }

    public function update(UpdateRequirementRequest $request, Requirement $requirement): JsonResponse|RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $updated = $this->requirementService->updateRequirement($requirement, $actor, $request->validated());

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $updated]);
        }

        return redirect()
            ->route('requirements.show', $updated)
            ->with('success', "Requerimiento {$updated->code} actualizado.");
    }

    public function close(CloseRequirementRequest $request, Requirement $requirement): JsonResponse|RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $closed = $this->requirementService->closeRequirement($requirement, $actor, $request->validated());

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $closed]);
        }

        return redirect()
            ->route('requirements.show', $closed)
            ->with('success', "Requerimiento {$closed->code} cerrado correctamente.");
    }

    public function reopen(ReopenRequirementRequest $request, Requirement $requirement): JsonResponse|RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $reopened = $this->requirementService->reopenRequirement($requirement, $actor, $request->validated());

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $reopened]);
        }

        return redirect()
            ->route('requirements.show', $reopened)
            ->with('success', "Requerimiento {$reopened->code} reabierto.");
    }

    public function destroy(Request $request, Requirement $requirement): JsonResponse|RedirectResponse
    {
        Gate::authorize('delete', $requirement);

        /** @var User $actor */
        $actor = $request->user();

        $requirement->delete();

        $this->auditService->record(
            auditable: $requirement,
            event: 'soft_deleted',
            actor: $actor,
            projectId: $requirement->project_id,
            oldValues: ['code' => $requirement->code, 'status' => $requirement->status->value],
        );

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['message' => 'Requerimiento archivado correctamente.']);
        }

        return redirect()
            ->route('requirements.catalog')
            ->with('success', 'Requerimiento archivado correctamente.');
    }
}
