<?php

namespace App\Http\Controllers;

use App\Http\Requests\Github\StoreGithubRepositoryRequest;
use App\Models\GithubInstallation;
use App\Models\GithubRepository;
use App\Models\Project;
use App\Models\User;
use App\Services\GithubService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class GithubRepositoryController extends Controller
{
    public function __construct(private readonly GithubService $githubService) {}

    public function index(Project $project): JsonResponse
    {
        Gate::authorize('viewAny', [GithubRepository::class, $project]);

        $repositories = $project->repositories()
            ->with('installation:id,account_login,status')
            ->withCount('pullRequests')
            ->orderBy('full_name')
            ->get();

        return response()->json(['data' => $repositories]);
    }

    public function store(StoreGithubRepositoryRequest $request, Project $project): JsonResponse|RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        /** @var GithubInstallation $installation */
        $installation = GithubInstallation::query()->findOrFail((int) $request->validated('github_installation_id'));

        $repository = $this->githubService->attachRepository(
            $project,
            $installation,
            $actor,
            $request->validated(),
        );

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $repository], 201);
        }

        return back()->with('success', "Repositorio {$repository->full_name} vinculado al proyecto.");
    }

    public function update(Request $request, GithubRepository $repository): JsonResponse|RedirectResponse
    {
        Gate::authorize('update', $repository);

        $validated = $request->validate([
            'is_active' => ['required', 'boolean'],
        ]);

        $repository->update(['is_active' => (bool) $validated['is_active']]);

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $repository->fresh()]);
        }

        return back()->with('success', "Estado del repositorio {$repository->full_name} actualizado.");
    }
}
