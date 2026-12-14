<?php

namespace App\Services;

use App\Enums\RequirementPriority;
use App\Enums\RequirementStatus;
use App\Enums\RiskStatus;
use App\Models\Project;
use App\Models\Requirement;
use App\Models\RequirementUpdate;
use App\Models\Risk;

class DashboardService
{
    /**
     * Builds real-time KPIs, status/priority breakdowns, risk heatmap, and recent activity for a project.
     *
     * @return array<string, mixed>
     */
    public function getProjectDashboard(Project $project): array
    {
        $requirements = Requirement::query()
            ->where('project_id', $project->id)
            ->get(['id', 'status', 'priority', 'progress', 'assigned_to']);

        $totalRequirements = $requirements->count();
        $averageProgress = $totalRequirements > 0
            ? round((float) $requirements->avg('progress'), 2)
            : 0.0;

        $byStatus = [];
        foreach (RequirementStatus::cases() as $status) {
            $byStatus[$status->value] = $requirements->where('status', $status)->count();
        }

        $byPriority = [];
        foreach (RequirementPriority::cases() as $priority) {
            $byPriority[$priority->value] = $requirements->where('priority', $priority)->count();
        }

        $assignedCount = $requirements->whereNotNull('assigned_to')->count();
        $completedProgressCount = $requirements->where('progress', 100)->count();

        $risks = Risk::query()
            ->whereIn('requirement_id', $requirements->pluck('id'))
            ->get(['id', 'probability', 'impact', 'status']);

        $risksByStatus = [];
        foreach (RiskStatus::cases() as $riskStatus) {
            $risksByStatus[$riskStatus->value] = $risks->where('status', $riskStatus)->count();
        }

        $riskSeverity = [
            'low' => 0,
            'moderate' => 0,
            'high' => 0,
            'critical' => 0,
        ];

        $heatmap = [];

        foreach ($risks as $risk) {
            $score = $risk->probability * $risk->impact;

            if ($score <= 4) {
                $riskSeverity['low']++;
            } elseif ($score <= 9) {
                $riskSeverity['moderate']++;
            } elseif ($score <= 16) {
                $riskSeverity['high']++;
            } else {
                $riskSeverity['critical']++;
            }

            if (in_array($risk->status, [RiskStatus::Open, RiskStatus::Monitoring], true)) {
                $key = "{$risk->probability}x{$risk->impact}";
                $heatmap[$key] = ($heatmap[$key] ?? 0) + 1;
            }
        }

        $recentUpdates = RequirementUpdate::query()
            ->whereIn('requirement_id', $requirements->pluck('id'))
            ->with([
                'user:id,name',
                'requirement:id,code,title,status,progress',
            ])
            ->withCount('evidences')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(15)
            ->get();

        return [
            'project' => [
                'id' => $project->id,
                'code' => $project->code,
                'name' => $project->name,
                'status' => $project->status->value,
            ],
            'summary' => [
                'total_requirements' => $totalRequirements,
                'assigned_requirements' => $assignedCount,
                'completed_progress_requirements' => $completedProgressCount,
                'closed_requirements' => $byStatus[RequirementStatus::Closed->value],
                'average_progress' => $averageProgress,
            ],
            'requirements_by_status' => $byStatus,
            'requirements_by_priority' => $byPriority,
            'risks' => [
                'total' => $risks->count(),
                'by_status' => $risksByStatus,
                'by_severity' => $riskSeverity,
                'active_heatmap' => $heatmap,
            ],
            'recent_updates' => $recentUpdates,
            'generated_at' => now('America/Lima')->toIso8601String(),
        ];
    }
}
