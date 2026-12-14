<?php

namespace App\Http\Controllers;

use App\Http\Requests\Requirements\StoreRequirementUpdateRequest;
use App\Models\Requirement;
use App\Models\User;
use App\Services\RequirementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Gate;

class RequirementUpdateController extends Controller
{
    public function __construct(private readonly RequirementService $requirementService) {}

    public function index(Requirement $requirement): JsonResponse
    {
        Gate::authorize('view', $requirement);

        $updates = $requirement->updates()
            ->with(['user:id,name,email', 'evidences'])
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(20);

        return response()->json($updates);
    }

    public function store(StoreRequirementUpdateRequest $request, Requirement $requirement): JsonResponse|RedirectResponse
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

        $update = $this->requirementService->recordUpdate(
            $requirement,
            $actor,
            $request->validated(),
            $files,
            $descriptions,
        );

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $update], 201);
        }

        return redirect()
            ->route('requirements.show', $requirement)
            ->with('success', "Avance registrado ({$update->new_progress}%).");
    }
}
