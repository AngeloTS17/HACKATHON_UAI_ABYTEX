<?php

namespace App\Http\Controllers;

use App\Http\Requests\Projects\StoreProjectRequest;
use App\Http\Requests\Projects\UpdateProjectRequest;
use App\Models\Project;
use App\Models\User;
use App\Services\ProjectService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class ProjectController extends Controller
{
    public function __construct(private readonly ProjectService $projectService) {}

    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', Project::class);

        /** @var User $actor */
        $actor = $request->user();

        $query = $this->projectService->visibleProjectsQuery($actor)->orderByDesc('created_at');

        if (is_string($request->query('status')) && $request->query('status') !== '') {
            $query->where('status', $request->query('status'));
        }

        return response()->json($query->paginate(15));
    }

    public function store(StoreProjectRequest $request): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $project = $this->projectService->createProject($actor, $request->validated());

        return response()->json(['data' => $project], 201);
    }

    public function show(Project $project): JsonResponse
    {
        Gate::authorize('view', $project);

        $project->load([
            'provider:id,name,type,is_active',
            'client:id,name,type,is_active',
            'projectMembers.user:id,name,email,organization_id,is_active',
            'projectMembers.user.roles:id,name,slug',
        ]);

        return response()->json(['data' => $project]);
    }

    public function update(UpdateProjectRequest $request, Project $project): JsonResponse
    {
        $updated = $this->projectService->updateProject($project, $request->validated());

        return response()->json(['data' => $updated]);
    }
}
