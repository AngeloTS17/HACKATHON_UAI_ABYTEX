<?php

namespace App\Http\Controllers;

use App\Http\Requests\Github\SyncPullRequestRequest;
use App\Models\GithubPullRequest;
use App\Models\GithubRepository;
use App\Models\Project;
use App\Models\User;
use App\Services\GithubService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class GithubPullRequestController extends Controller
{
    public function __construct(private readonly GithubService $githubService) {}

    public function index(Request $request, Project $project): JsonResponse
    {
        Gate::authorize('viewAny', [GithubRepository::class, $project]);

        $repositoryIds = $project->repositories()->pluck('id');

        $query = GithubPullRequest::query()
            ->whereIn('repository_id', $repositoryIds)
            ->with(['repository:id,name,full_name', 'requirements:id,code,title,status,progress'])
            ->orderByDesc('github_updated_at');

        if (is_string($request->query('state')) && $request->query('state') !== '') {
            $query->where('state', $request->query('state'));
        }

        if ($request->boolean('unlinked_only')) {
            $query->whereDoesntHave('requirements');
        }

        return response()->json($query->paginate(20));
    }

    public function sync(SyncPullRequestRequest $request, GithubRepository $repository): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $pullRequest = $this->githubService->syncPullRequestFromPayload(
            $repository,
            $request->validated(),
            $actor,
        );

        if ($pullRequest === null) {
            return response()->json([
                'message' => 'El repositorio o su instalación de GitHub no están activos.',
            ], 422);
        }

        return response()->json(['data' => $pullRequest]);
    }
}
