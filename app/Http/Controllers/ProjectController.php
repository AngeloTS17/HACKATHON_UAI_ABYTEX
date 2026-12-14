<?php

namespace App\Http\Controllers;

use App\Enums\OrganizationType;
use App\Http\Requests\Projects\StoreProjectRequest;
use App\Http\Requests\Projects\UpdateProjectRequest;
use App\Models\Organization;
use App\Models\Project;
use App\Models\User;
use App\Services\ProjectService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function __construct(private readonly ProjectService $projectService) {}

    public function index(Request $request): JsonResponse|Response
    {
        Gate::authorize('viewAny', Project::class);

        /** @var User $actor */
        $actor = $request->user();

        $query = $this->projectService
            ->visibleProjectsQuery($actor)
            ->withCount('requirements')
            ->withAvg('requirements as average_progress', 'progress')
            ->with([
                'projectMembers' => fn ($q) => $q->with([
                    'user:id,name,email,organization_id,is_active',
                    'user.roles:id,name,slug',
                ])->orderByDesc('joined_at'),
            ])
            ->orderByDesc('created_at');

        if (is_string($request->query('status')) && $request->query('status') !== '') {
            $query->where('status', $request->query('status'));
        }

        if (is_string($request->query('search')) && trim($request->query('search')) !== '') {
            $term = '%'.trim($request->query('search')).'%';
            $query->where(function ($sub) use ($term): void {
                $sub->where('name', 'like', $term)->orWhere('code', 'like', $term);
            });
        }

        $paginated = $query->paginate(15)->withQueryString();

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json($paginated);
        }

        $eligibleUsers = User::query()
            ->where('is_active', true)
            ->with(['organization:id,name,type', 'roles:id,name,slug'])
            ->orderBy('name')
            ->get(['id', 'organization_id', 'name', 'email', 'is_active']);

        return Inertia::render('projects/index', [
            'projects' => $paginated,
            'filters' => [
                'search' => (string) $request->query('search', ''),
                'status' => (string) $request->query('status', ''),
            ],
            'canCreate' => $actor->can('create', Project::class),
            'eligibleUsers' => $eligibleUsers,
        ]);
    }

    public function create(Request $request): Response
    {
        Gate::authorize('create', Project::class);

        $providers = Organization::query()
            ->where('type', OrganizationType::Provider->value)
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'type', 'is_active']);

        $clients = Organization::query()
            ->where('type', OrganizationType::Client->value)
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'type', 'is_active']);

        return Inertia::render('projects/create', [
            'providers' => $providers,
            'clients' => $clients,
        ]);
    }

    public function store(StoreProjectRequest $request): JsonResponse|RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $project = $this->projectService->createProject($actor, $request->validated());

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $project], 201);
        }

        return redirect()
            ->route('projects.index')
            ->with('success', "Proyecto {$project->code} creado correctamente.");
    }

    public function show(Request $request, Project $project): JsonResponse|RedirectResponse
    {
        Gate::authorize('view', $project);

        $project->load([
            'provider:id,name,type,is_active',
            'client:id,name,type,is_active',
            'projectMembers.user:id,name,email,organization_id,is_active',
            'projectMembers.user.roles:id,name,slug',
        ]);

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $project]);
        }

        return redirect()->route('projects.index', ['selected' => $project->id]);
    }

    public function edit(Project $project): Response
    {
        Gate::authorize('update', $project);

        $providers = Organization::query()
            ->where('type', OrganizationType::Provider->value)
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'type', 'is_active']);

        $clients = Organization::query()
            ->where('type', OrganizationType::Client->value)
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'type', 'is_active']);

        return Inertia::render('projects/edit', [
            'project' => $project,
            'providers' => $providers,
            'clients' => $clients,
        ]);
    }

    public function update(UpdateProjectRequest $request, Project $project): JsonResponse|RedirectResponse
    {
        $updated = $this->projectService->updateProject($project, $request->validated());

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $updated]);
        }

        return redirect()
            ->route('projects.index')
            ->with('success', "Proyecto {$updated->code} actualizado correctamente.");
    }
}
