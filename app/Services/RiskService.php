<?php

namespace App\Services;

use App\Enums\RiskStatus;
use App\Models\Project;
use App\Models\Requirement;
use App\Models\Risk;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RiskService
{
    public function __construct(private readonly AuditService $auditService) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public function createRisk(Requirement $requirement, User $actor, array $data): Risk
    {
        $assignedTo = isset($data['assigned_to']) && is_numeric($data['assigned_to'])
            ? (int) $data['assigned_to']
            : null;

        if ($assignedTo !== null) {
            $this->assertProjectMember($requirement->project, $assignedTo);
        }

        return DB::transaction(function () use ($requirement, $actor, $data, $assignedTo): Risk {
            $status = RiskStatus::from((string) ($data['status'] ?? RiskStatus::Open->value));
            $resolvedAt = in_array($status, [RiskStatus::Mitigated, RiskStatus::Accepted], true)
                ? now()
                : null;

            $risk = Risk::query()->create([
                'requirement_id' => $requirement->id,
                'reported_by' => $actor->id,
                'assigned_to' => $assignedTo,
                'title' => (string) $data['title'],
                'description' => (string) $data['description'],
                'probability' => (int) $data['probability'],
                'impact' => (int) $data['impact'],
                'mitigation_plan' => $data['mitigation_plan'] ?? null,
                'status' => $status->value,
                'resolved_at' => $resolvedAt,
            ]);

            $this->auditService->record(
                auditable: $risk,
                event: 'created',
                actor: $actor,
                projectId: $requirement->project_id,
                newValues: [
                    'requirement_id' => $requirement->id,
                    'title' => $risk->title,
                    'probability' => $risk->probability,
                    'impact' => $risk->impact,
                    'status' => $risk->status->value,
                ],
            );

            return $risk->load(['reporter:id,name,email', 'assignee:id,name,email']);
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function updateRisk(Risk $risk, User $actor, array $data): Risk
    {
        if (array_key_exists('assigned_to', $data) && $data['assigned_to'] !== null) {
            $this->assertProjectMember($risk->requirement->project, (int) $data['assigned_to']);
        }

        return DB::transaction(function () use ($risk, $actor, $data): Risk {
            /** @var Risk $locked */
            $locked = Risk::query()->lockForUpdate()->findOrFail($risk->id);

            $allowedFields = [
                'assigned_to',
                'title',
                'description',
                'probability',
                'impact',
                'mitigation_plan',
                'status',
            ];

            $payload = array_intersect_key($data, array_flip($allowedFields));
            $oldValues = [
                'assigned_to' => $locked->assigned_to,
                'title' => $locked->title,
                'probability' => $locked->probability,
                'impact' => $locked->impact,
                'mitigation_plan' => $locked->mitigation_plan,
                'status' => $locked->status->value,
                'resolved_at' => $locked->resolved_at?->toIso8601String(),
            ];

            $locked->fill($payload);

            if (array_key_exists('status', $payload)) {
                $newStatus = RiskStatus::from((string) $payload['status']);
                if (in_array($newStatus, [RiskStatus::Mitigated, RiskStatus::Accepted], true)) {
                    $locked->resolved_at ??= now();
                } else {
                    $locked->resolved_at = null;
                }
            }

            $locked->save();

            $this->auditService->record(
                auditable: $locked,
                event: 'updated',
                actor: $actor,
                projectId: $locked->requirement->project_id,
                oldValues: $oldValues,
                newValues: [
                    'assigned_to' => $locked->assigned_to,
                    'title' => $locked->title,
                    'probability' => $locked->probability,
                    'impact' => $locked->impact,
                    'mitigation_plan' => $locked->mitigation_plan,
                    'status' => $locked->status->value,
                    'resolved_at' => $locked->resolved_at?->toIso8601String(),
                ],
            );

            return $locked->load(['reporter:id,name,email', 'assignee:id,name,email']);
        });
    }

    private function assertProjectMember(Project $project, int $userId): void
    {
        $user = User::query()->find($userId);

        if (
            $user === null
            || ! $user->is_active
            || ! in_array($user->organization_id, [$project->provider_id, $project->client_id], true)
            || ! $user->isActiveMemberOf($project)
        ) {
            throw ValidationException::withMessages([
                'assigned_to' => ['El responsable del riesgo debe ser un miembro activo del proyecto.'],
            ]);
        }
    }
}
