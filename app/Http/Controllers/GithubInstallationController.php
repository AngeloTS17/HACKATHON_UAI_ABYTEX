<?php

namespace App\Http\Controllers;

use App\Http\Requests\Github\StoreGithubInstallationRequest;
use App\Models\GithubInstallation;
use App\Models\Organization;
use App\Models\User;
use App\Services\GithubService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class GithubInstallationController extends Controller
{
    public function __construct(private readonly GithubService $githubService) {}

    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', GithubInstallation::class);

        /** @var User $actor */
        $actor = $request->user();

        $query = GithubInstallation::query()
            ->with(['organization:id,name,type', 'connectedBy:id,name'])
            ->withCount('repositories')
            ->orderByDesc('created_at');

        if (! $actor->isSuperAdmin()) {
            $query->where('organization_id', $actor->organization_id);
        }

        return response()->json($query->paginate(15));
    }

    public function store(StoreGithubInstallationRequest $request): JsonResponse|RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        /** @var Organization $organization */
        $organization = Organization::query()->findOrFail((int) $request->validated('organization_id'));

        if (! $actor->isSuperAdmin() && $organization->id !== $actor->organization_id) {
            abort(403);
        }

        $installation = $this->githubService->registerInstallation($organization, $actor, $request->validated());

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $installation], 201);
        }

        return back()->with('success', "Instalación de GitHub ({$installation->account_login}) registrada.");
    }
}
