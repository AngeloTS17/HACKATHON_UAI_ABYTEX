<?php

namespace App\Services;

use App\Enums\RequirementPriority;
use App\Enums\RequirementStatus;
use App\Models\Project;
use App\Models\Requirement;
use App\Models\RequirementCategory;
use App\Models\RequirementUpdate;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RequirementService
{
    public function __construct(
        private readonly EvidenceService $evidenceService,
        private readonly AuditService $auditService,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     * @param  list<UploadedFile>  $files
     * @param  list<string|null>  $evidenceDescriptions
     */
    public function createRequirement(
        Project $project,
        User $actor,
        array $data,
        array $files = [],
        array $evidenceDescriptions = [],
    ): Requirement {
        $this->assertActiveCategory((int) $data['category_id']);

        $assignedTo = isset($data['assigned_to']) && is_numeric($data['assigned_to'])
            ? (int) $data['assigned_to']
            : null;

        if ($assignedTo !== null) {
            $this->assertValidAssignee($project, $assignedTo);
        }

        $storedPaths = [];

        try {
            return DB::transaction(function () use (
                $project,
                $actor,
                $data,
                $assignedTo,
                $files,
                $evidenceDescriptions,
                &$storedPaths,
            ): Requirement {
                /** @var Project $lockedProject */
                $lockedProject = Project::query()->lockForUpdate()->findOrFail($project->id);
                $code = $this->generateNextCode($lockedProject);

                $requirement = Requirement::query()->create([
                    'project_id' => $lockedProject->id,
                    'category_id' => (int) $data['category_id'],
                    'created_by' => $actor->id,
                    'assigned_to' => $assignedTo,
                    'code' => $code,
                    'title' => (string) $data['title'],
                    'description' => (string) $data['description'],
                    'acceptance_criteria' => $data['acceptance_criteria'] ?? null,
                    'priority' => $data['priority'] ?? RequirementPriority::Medium->value,
                    'status' => RequirementStatus::Pending->value,
                    'progress' => 0,
                    'estimated_hours' => $data['estimated_hours'] ?? null,
                    'start_date' => $data['start_date'] ?? null,
                    'due_date' => $data['due_date'] ?? null,
                ]);

                $initialUpdate = RequirementUpdate::query()->create([
                    'requirement_id' => $requirement->id,
                    'user_id' => $actor->id,
                    'title' => 'Registro inicial del requerimiento',
                    'description' => (string) ($data['initial_update_description'] ?? 'Requerimiento registrado inicialmente al 0%.'),
                    'previous_progress' => 0,
                    'new_progress' => 0,
                    'previous_status' => RequirementStatus::Pending->value,
                    'new_status' => RequirementStatus::Pending->value,
                    'created_at' => now(),
                ]);

                if ($files !== []) {
                    $prepared = $this->evidenceService->storeUploadedFiles(
                        $lockedProject->id,
                        $requirement->id,
                        $files,
                        $evidenceDescriptions,
                    );
                    $storedPaths = array_column($prepared, 'file_path');
                    $this->evidenceService->attachPreparedFiles($initialUpdate, $actor, $prepared);
                }

                $this->auditService->record(
                    auditable: $requirement,
                    event: 'created',
                    actor: $actor,
                    projectId: $lockedProject->id,
                    newValues: [
                        'code' => $requirement->code,
                        'title' => $requirement->title,
                        'priority' => $requirement->priority->value,
                        'status' => $requirement->status->value,
                        'progress' => $requirement->progress,
                        'assigned_to' => $requirement->assigned_to,
                    ],
                );

                return $requirement->load([
                    'category',
                    'creator:id,name,email',
                    'assignee:id,name,email',
                    'updates.evidences',
                ]);
            });
        } catch (\Throwable $exception) {
            if ($storedPaths !== []) {
                $this->evidenceService->cleanupStoredFiles($storedPaths);
            }

            throw $exception;
        }
    }

    /**
     * Updates requirement metadata (not progress/status directly).
     *
     * @param  array<string, mixed>  $data
     */
    public function updateRequirement(Requirement $requirement, User $actor, array $data): Requirement
    {
        if (array_key_exists('category_id', $data)) {
            $this->assertActiveCategory((int) $data['category_id']);
        }

        if (array_key_exists('assigned_to', $data) && $data['assigned_to'] !== null) {
            $this->assertValidAssignee($requirement->project, (int) $data['assigned_to']);
        }

        return DB::transaction(function () use ($requirement, $actor, $data): Requirement {
            /** @var Requirement $locked */
            $locked = Requirement::query()->lockForUpdate()->findOrFail($requirement->id);

            $allowedFields = [
                'category_id',
                'assigned_to',
                'title',
                'description',
                'acceptance_criteria',
                'priority',
                'estimated_hours',
                'start_date',
                'due_date',
            ];

            $payload = array_intersect_key($data, array_flip($allowedFields));
            $oldValues = $locked->only(array_keys($payload));

            $locked->fill($payload);
            $locked->save();

            $this->auditService->record(
                auditable: $locked,
                event: 'updated',
                actor: $actor,
                projectId: $locked->project_id,
                oldValues: $oldValues,
                newValues: $locked->only(array_keys($payload)),
            );

            return $locked->load([
                'category',
                'creator:id,name,email',
                'assignee:id,name,email',
            ]);
        });
    }

    /**
     * Records a new progress update atomically, preserving all previous history.
     *
     * @param  array<string, mixed>  $data
     * @param  list<UploadedFile>  $files
     * @param  list<string|null>  $evidenceDescriptions
     */
    public function recordUpdate(
        Requirement $requirement,
        User $actor,
        array $data,
        array $files = [],
        array $evidenceDescriptions = [],
    ): RequirementUpdate {
        $preparedFiles = [];
        $storedPaths = [];

        if ($files !== []) {
            $preparedFiles = $this->evidenceService->storeUploadedFiles(
                $requirement->project_id,
                $requirement->id,
                $files,
                $evidenceDescriptions,
            );
            $storedPaths = array_column($preparedFiles, 'file_path');
        }

        try {
            return DB::transaction(function () use ($requirement, $actor, $data, $preparedFiles): RequirementUpdate {
                /** @var Requirement $locked */
                $locked = Requirement::query()->lockForUpdate()->findOrFail($requirement->id);

                if ($locked->status === RequirementStatus::Closed) {
                    throw ValidationException::withMessages([
                        'status' => ['No se pueden registrar avances en un requerimiento cerrado. Debe reabrirse primero.'],
                    ]);
                }

                $previousProgress = $locked->progress;
                $previousStatus = $locked->status;

                $newProgress = (int) $data['new_progress'];
                if ($newProgress < 0 || $newProgress > 100) {
                    throw ValidationException::withMessages([
                        'new_progress' => ['El porcentaje de avance debe estar entre 0 y 100.'],
                    ]);
                }

                $newStatusValue = (string) ($data['new_status'] ?? $previousStatus->value);
                $newStatus = RequirementStatus::tryFrom($newStatusValue);

                if ($newStatus === null || $newStatus === RequirementStatus::Closed || ! $previousStatus->canTransitionTo($newStatus)) {
                    throw ValidationException::withMessages([
                        'new_status' => ["Transición de estado no permitida de '{$previousStatus->value}' a '{$newStatusValue}'."],
                    ]);
                }

                $update = RequirementUpdate::query()->create([
                    'requirement_id' => $locked->id,
                    'user_id' => $actor->id,
                    'title' => (string) $data['title'],
                    'description' => (string) $data['description'],
                    'previous_progress' => $previousProgress,
                    'new_progress' => $newProgress,
                    'previous_status' => $previousStatus->value,
                    'new_status' => $newStatus->value,
                    'hours_spent' => $data['hours_spent'] ?? null,
                    'commit_hash' => $data['commit_hash'] ?? null,
                    'pull_request_url' => $data['pull_request_url'] ?? null,
                    'created_at' => now(),
                ]);

                if ($preparedFiles !== []) {
                    $this->evidenceService->attachPreparedFiles($update, $actor, $preparedFiles);
                }

                $locked->progress = $newProgress;
                $locked->status = $newStatus;
                $locked->save();

                $this->auditService->record(
                    auditable: $locked,
                    event: 'progress_updated',
                    actor: $actor,
                    projectId: $locked->project_id,
                    oldValues: [
                        'progress' => $previousProgress,
                        'status' => $previousStatus->value,
                    ],
                    newValues: [
                        'progress' => $newProgress,
                        'status' => $newStatus->value,
                        'requirement_update_id' => $update->id,
                    ],
                );

                return $update->load(['user:id,name,email', 'evidences']);
            });
        } catch (\Throwable $exception) {
            if ($storedPaths !== []) {
                $this->evidenceService->cleanupStoredFiles($storedPaths);
            }

            throw $exception;
        }
    }

    /**
     * Closes a requirement at 100%, preserving all history and risks.
     *
     * @param  array<string, mixed>  $data
     */
    public function closeRequirement(Requirement $requirement, User $actor, array $data): Requirement
    {
        return DB::transaction(function () use ($requirement, $actor, $data): Requirement {
            /** @var Requirement $locked */
            $locked = Requirement::query()->lockForUpdate()->findOrFail($requirement->id);

            if ($locked->status === RequirementStatus::Closed) {
                throw ValidationException::withMessages([
                    'status' => ['El requerimiento ya se encuentra cerrado.'],
                ]);
            }

            if ($locked->progress < 100) {
                throw ValidationException::withMessages([
                    'progress' => ['El requerimiento debe alcanzar el 100% de avance antes de cerrarse.'],
                ]);
            }

            $previousStatus = $locked->status;
            $closureNotes = isset($data['closure_notes']) && is_string($data['closure_notes'])
                ? $data['closure_notes']
                : null;

            $locked->status = RequirementStatus::Closed;
            $locked->closed_at = now();
            $locked->closed_by = $actor->id;
            $locked->closure_notes = $closureNotes;
            $locked->save();

            RequirementUpdate::query()->create([
                'requirement_id' => $locked->id,
                'user_id' => $actor->id,
                'title' => 'Cierre de requerimiento',
                'description' => $closureNotes ?? 'Requerimiento cerrado formalmente.',
                'previous_progress' => $locked->progress,
                'new_progress' => $locked->progress,
                'previous_status' => $previousStatus->value,
                'new_status' => RequirementStatus::Closed->value,
                'created_at' => now(),
            ]);

            $this->auditService->record(
                auditable: $locked,
                event: 'closed',
                actor: $actor,
                projectId: $locked->project_id,
                oldValues: ['status' => $previousStatus->value],
                newValues: [
                    'status' => RequirementStatus::Closed->value,
                    'closed_by' => $actor->id,
                    'closure_notes' => $closureNotes,
                ],
            );

            return $locked->load(['closedByUser:id,name,email', 'updates' => fn ($q) => $q->orderByDesc('created_at')->orderByDesc('id')]);
        });
    }

    /**
     * Reopens a closed requirement, clearing current closure fields while keeping all historical records.
     *
     * @param  array<string, mixed>  $data
     */
    public function reopenRequirement(Requirement $requirement, User $actor, array $data): Requirement
    {
        return DB::transaction(function () use ($requirement, $actor, $data): Requirement {
            /** @var Requirement $locked */
            $locked = Requirement::query()->lockForUpdate()->findOrFail($requirement->id);

            if ($locked->status !== RequirementStatus::Closed) {
                throw ValidationException::withMessages([
                    'status' => ['Solo se puede reabrir un requerimiento que esté cerrado.'],
                ]);
            }

            $targetStatusValue = (string) ($data['new_status'] ?? RequirementStatus::InProgress->value);
            $targetStatus = RequirementStatus::tryFrom($targetStatusValue);

            if ($targetStatus === null || ! in_array($targetStatus, RequirementStatus::reopenTargetStatuses(), true)) {
                throw ValidationException::withMessages([
                    'new_status' => ['Estado destino inválido para reapertura.'],
                ]);
            }

            $previousProgress = $locked->progress;
            $newProgress = array_key_exists('new_progress', $data) && is_numeric($data['new_progress'])
                ? (int) $data['new_progress']
                : $previousProgress;

            $oldClosureSnapshot = [
                'status' => $locked->status->value,
                'progress' => $previousProgress,
                'closed_at' => $locked->closed_at?->toIso8601String(),
                'closed_by' => $locked->closed_by,
                'closure_notes' => $locked->closure_notes,
            ];

            $locked->status = $targetStatus;
            $locked->progress = $newProgress;
            $locked->closed_at = null;
            $locked->closed_by = null;
            $locked->closure_notes = null;
            $locked->save();

            RequirementUpdate::query()->create([
                'requirement_id' => $locked->id,
                'user_id' => $actor->id,
                'title' => 'Reapertura de requerimiento',
                'description' => (string) $data['reason'],
                'previous_progress' => $previousProgress,
                'new_progress' => $newProgress,
                'previous_status' => RequirementStatus::Closed->value,
                'new_status' => $targetStatus->value,
                'created_at' => now(),
            ]);

            $this->auditService->record(
                auditable: $locked,
                event: 'reopened',
                actor: $actor,
                projectId: $locked->project_id,
                oldValues: $oldClosureSnapshot,
                newValues: [
                    'status' => $targetStatus->value,
                    'progress' => $newProgress,
                    'reason' => (string) $data['reason'],
                ],
            );

            return $locked->load(['updates' => fn ($q) => $q->orderByDesc('created_at')->orderByDesc('id')]);
        });
    }

    private function generateNextCode(Project $project): string
    {
        $prefix = strtoupper($project->code).'-REQ-';

        /** @var list<string> $existingCodes */
        $existingCodes = Requirement::withTrashed()
            ->where('project_id', $project->id)
            ->where('code', 'like', $prefix.'%')
            ->pluck('code')
            ->all();

        $maxNumber = 0;

        foreach ($existingCodes as $code) {
            $suffix = substr($code, strlen($prefix));
            if (ctype_digit($suffix)) {
                $maxNumber = max($maxNumber, (int) $suffix);
            }
        }

        return $prefix.str_pad((string) ($maxNumber + 1), 3, '0', STR_PAD_LEFT);
    }

    private function assertActiveCategory(int $categoryId): void
    {
        $exists = RequirementCategory::query()
            ->where('id', $categoryId)
            ->where('is_active', true)
            ->exists();

        if (! $exists) {
            throw ValidationException::withMessages([
                'category_id' => ['La categoría seleccionada no existe o está inactiva.'],
            ]);
        }
    }

    private function assertValidAssignee(Project $project, int $userId): void
    {
        $user = User::query()->find($userId);

        if (
            $user === null
            || ! $user->is_active
            || $user->organization_id !== $project->provider_id
            || ! $user->isActiveMemberOf($project)
        ) {
            throw ValidationException::withMessages([
                'assigned_to' => ['El responsable asignado debe ser un miembro activo de la organización proveedora en este proyecto.'],
            ]);
        }
    }
}
