<?php

namespace App\Services;

use App\Enums\RiskStatus;
use App\Models\Project;
use App\Models\RequirementUpdate;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Gate;

class TraceabilityReportService
{
    private const REPORT_TIMEZONE = 'America/Lima';

    public function __construct(private readonly ProjectService $projectService) {}

    /**
     * Unified base query shared by the JSON traceability report and XLSX export.
     * Filters by requirement_updates.created_at using a half-open [start, endExclusive) interval.
     *
     * @param  array<string, mixed>  $filters
     * @return Builder<RequirementUpdate>
     */
    public function buildActivityQuery(User $actor, array $filters): Builder
    {
        if (isset($filters['project_id']) && is_numeric($filters['project_id'])) {
            $project = Project::query()->findOrFail((int) $filters['project_id']);
            Gate::forUser($actor)->authorize('view', $project);
            $authorizedProjectIds = [$project->id];
        } else {
            /** @var list<int> $authorizedProjectIds */
            $authorizedProjectIds = $this->projectService
                ->visibleProjectsQuery($actor)
                ->pluck('projects.id')
                ->map(static fn (mixed $id): int => (int) $id)
                ->all();
        }

        $query = RequirementUpdate::query()
            ->with([
                'user:id,name,email',
                'requirement' => static function ($reqQuery): void {
                    $reqQuery
                        ->with([
                            'project:id,code,name',
                            'category:id,name,color',
                            'assignee:id,name,email',
                        ])
                        ->withCount([
                            'risks as open_risks_count' => static function (Builder $riskQuery): void {
                                $riskQuery->whereIn('status', [
                                    RiskStatus::Open->value,
                                    RiskStatus::Monitoring->value,
                                ]);
                            },
                        ]);
                },
            ])
            ->withCount('evidences')
            ->whereHas('requirement', static function (Builder $reqQuery) use ($authorizedProjectIds, $filters): void {
                $reqQuery->whereIn('project_id', $authorizedProjectIds);

                if (isset($filters['requirement_id']) && is_numeric($filters['requirement_id'])) {
                    $reqQuery->where('id', (int) $filters['requirement_id']);
                }

                if (isset($filters['assigned_to']) && is_numeric($filters['assigned_to'])) {
                    $reqQuery->where('assigned_to', (int) $filters['assigned_to']);
                }

                if (isset($filters['status']) && is_string($filters['status']) && $filters['status'] !== '') {
                    $reqQuery->where('status', $filters['status']);
                }

                if (isset($filters['priority']) && is_string($filters['priority']) && $filters['priority'] !== '') {
                    $reqQuery->where('priority', $filters['priority']);
                }

                if (array_key_exists('has_open_risks', $filters) && $filters['has_open_risks'] !== null) {
                    $hasOpenRisks = filter_var($filters['has_open_risks'], FILTER_VALIDATE_BOOLEAN);

                    if ($hasOpenRisks) {
                        $reqQuery->whereHas('risks', static function (Builder $riskQuery): void {
                            $riskQuery->whereIn('status', [
                                RiskStatus::Open->value,
                                RiskStatus::Monitoring->value,
                            ]);
                        });
                    } else {
                        $reqQuery->whereDoesntHave('risks', static function (Builder $riskQuery): void {
                            $riskQuery->whereIn('status', [
                                RiskStatus::Open->value,
                                RiskStatus::Monitoring->value,
                            ]);
                        });
                    }
                }
            });

        $storageTimezone = (string) config('app.timezone', 'UTC');

        if (isset($filters['date_from']) && is_string($filters['date_from']) && $filters['date_from'] !== '') {
            $start = CarbonImmutable::createFromFormat('Y-m-d', $filters['date_from'], self::REPORT_TIMEZONE)
                ?->startOfDay()
                ->setTimezone($storageTimezone);

            if ($start !== null) {
                $query->where('requirement_updates.created_at', '>=', $start);
            }
        }

        if (isset($filters['date_to']) && is_string($filters['date_to']) && $filters['date_to'] !== '') {
            $endExclusive = CarbonImmutable::createFromFormat('Y-m-d', $filters['date_to'], self::REPORT_TIMEZONE)
                ?->addDay()
                ->startOfDay()
                ->setTimezone($storageTimezone);

            if ($endExclusive !== null) {
                $query->where('requirement_updates.created_at', '<', $endExclusive);
            }
        }

        return $query
            ->orderByDesc('requirement_updates.created_at')
            ->orderByDesc('requirement_updates.id');
    }

    /**
     * Normalizes a RequirementUpdate record into a flat structure shared by JSON & Excel.
     *
     * @return array<string, mixed>
     */
    public function formatRow(RequirementUpdate $update): array
    {
        $requirement = $update->requirement;

        return [
            'update_id' => $update->id,
            'recorded_at' => $update->created_at->setTimezone(self::REPORT_TIMEZONE)->format('Y-m-d H:i:s'),
            'project_code' => $requirement->project->code,
            'project_name' => $requirement->project->name,
            'requirement_code' => $requirement->code,
            'requirement_title' => $requirement->title,
            'category' => $requirement->category->name,
            'priority' => $requirement->priority->value,
            'assignee' => $requirement->assignee !== null ? $requirement->assignee->name : 'Sin asignar',
            'recorded_by' => $update->user->name,
            'update_title' => $update->title,
            'update_description' => $update->description,
            'historical_previous_progress' => $update->previous_progress,
            'historical_new_progress' => $update->new_progress,
            'historical_previous_status' => $update->previous_status,
            'historical_new_status' => $update->new_status,
            'current_progress' => $requirement->progress,
            'current_status' => $requirement->status->value,
            'hours_spent' => $update->hours_spent !== null ? (float) $update->hours_spent : null,
            'evidences_count' => (int) ($update->getAttribute('evidences_count') ?? 0),
            'open_risks_count' => (int) ($requirement->getAttribute('open_risks_count') ?? 0),
        ];
    }
}
