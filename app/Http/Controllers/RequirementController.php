<?php

namespace App\Http\Controllers;

use App\Http\Requests\Requirements\CloseRequirementRequest;
use App\Http\Requests\Requirements\ReopenRequirementRequest;
use App\Http\Requests\Requirements\StoreRequirementRequest;
use App\Http\Requests\Requirements\UpdateRequirementRequest;
use App\Models\Project;
use App\Models\Requirement;
use App\Models\User;
use App\Services\AuditService;
use App\Services\RequirementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Gate;

class RequirementController extends Controller
{
    public function __construct(
        private readonly RequirementService $requirementService,
        private readonly AuditService $auditService,
    ) {}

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

    public function store(StoreRequirementRequest $request, Project $project): JsonResponse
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

        return response()->json(['data' => $requirement], 201);
    }

    public function show(Requirement $requirement): JsonResponse
    {
        Gate::authorize('view', $requirement);

        $requirement->load([
            'project:id,code,name,provider_id,client_id',
            'category:id,name,color',
            'creator:id,name,email',
            'assignee:id,name,email',
            'closedByUser:id,name,email',
            'updates' => fn ($query) => $query->with(['user:id,name', 'evidences'])->orderByDesc('created_at')->orderByDesc('id'),
            'risks' => fn ($query) => $query->with(['reporter:id,name', 'assignee:id,name'])->orderByDesc('created_at'),
        ]);

        return response()->json(['data' => $requirement]);
    }

    public function update(UpdateRequirementRequest $request, Requirement $requirement): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $updated = $this->requirementService->updateRequirement($requirement, $actor, $request->validated());

        return response()->json(['data' => $updated]);
    }

    public function close(CloseRequirementRequest $request, Requirement $requirement): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $closed = $this->requirementService->closeRequirement($requirement, $actor, $request->validated());

        return response()->json(['data' => $closed]);
    }

    public function reopen(ReopenRequirementRequest $request, Requirement $requirement): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $reopened = $this->requirementService->reopenRequirement($requirement, $actor, $request->validated());

        return response()->json(['data' => $reopened]);
    }

    public function destroy(Request $request, Requirement $requirement): JsonResponse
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

        return response()->json(['message' => 'Requerimiento archivado correctamente.']);
    }
}
