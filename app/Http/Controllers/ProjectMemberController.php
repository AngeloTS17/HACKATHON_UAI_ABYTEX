<?php

namespace App\Http\Controllers;

use App\Http\Requests\Projects\StoreProjectMemberRequest;
use App\Http\Requests\Projects\UpdateProjectMemberRequest;
use App\Models\Project;
use App\Models\ProjectMember;
use App\Models\User;
use App\Services\ProjectService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;

class ProjectMemberController extends Controller
{
    public function __construct(private readonly ProjectService $projectService) {}

    public function index(Project $project): JsonResponse
    {
        Gate::authorize('view', $project);

        $members = $project->projectMembers()
            ->with(['user:id,name,email,organization_id,is_active', 'user.roles:id,name,slug', 'addedBy:id,name'])
            ->orderByDesc('joined_at')
            ->get();

        return response()->json(['data' => $members]);
    }

    public function store(StoreProjectMemberRequest $request, Project $project): JsonResponse|RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        /** @var User $member */
        $member = User::query()->findOrFail((int) $request->validated('user_id'));

        $projectMember = $this->projectService->addMember($project, $actor, $member);

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $projectMember], 201);
        }

        return back()->with('success', 'Integrante agregado al proyecto.');
    }

    public function update(UpdateProjectMemberRequest $request, Project $project, ProjectMember $member): JsonResponse|RedirectResponse
    {
        abort_if($member->project_id !== $project->id, 404);

        $updated = $this->projectService->updateMemberStatus($member, (bool) $request->validated('is_active'));

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $updated]);
        }

        return back()->with('success', 'Estado del integrante actualizado.');
    }
}
