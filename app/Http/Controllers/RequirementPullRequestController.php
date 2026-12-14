<?php

namespace App\Http\Controllers;

use App\Http\Requests\Github\LinkRequirementPullRequestRequest;
use App\Models\GithubPullRequest;
use App\Models\Requirement;
use App\Models\User;
use App\Services\GithubService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class RequirementPullRequestController extends Controller
{
    public function __construct(private readonly GithubService $githubService) {}

    public function index(Request $request, Requirement $requirement): JsonResponse
    {
        Gate::authorize('view', $requirement);

        /** @var User $actor */
        $actor = $request->user();

        $requirement->load(['pullRequests.repository:id,name,full_name']);

        $formatted = $requirement->pullRequests
            ->map(fn (GithubPullRequest $pr): array => $this->githubService->formatPullRequestForUser($pr, $actor))
            ->values();

        return response()->json([
            'data' => $formatted,
            'technical_integration' => $this->githubService->calculateTechnicalIntegration($requirement),
            'functional_progress' => $requirement->progress,
        ]);
    }

    public function store(LinkRequirementPullRequestRequest $request, Requirement $requirement): JsonResponse|RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        /** @var GithubPullRequest $pullRequest */
        $pullRequest = GithubPullRequest::query()->findOrFail((int) $request->validated('pull_request_id'));

        $this->githubService->linkPullRequestManually($requirement, $pullRequest, $actor);

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json([
                'message' => 'Pull Request vinculado correctamente.',
                'technical_integration' => $this->githubService->calculateTechnicalIntegration($requirement->fresh('pullRequests') ?? $requirement),
            ], 201);
        }

        return back()->with('success', "PR #{$pullRequest->number} vinculado al requerimiento.");
    }

    public function destroy(Request $request, Requirement $requirement, GithubPullRequest $pullRequest): JsonResponse|RedirectResponse
    {
        Gate::authorize('update', $requirement);

        /** @var User $actor */
        $actor = $request->user();

        $this->githubService->unlinkPullRequest($requirement, $pullRequest, $actor);

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json([
                'message' => 'Pull Request desvinculado correctamente.',
            ]);
        }

        return back()->with('success', "PR #{$pullRequest->number} desvinculado del requerimiento.");
    }
}
