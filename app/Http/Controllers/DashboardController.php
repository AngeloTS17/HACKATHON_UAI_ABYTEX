<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\User;
use App\Services\DashboardService;
use App\Services\ProjectService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        private readonly ProjectService $projectService,
        private readonly DashboardService $dashboardService,
    ) {}

    public function index(Request $request): Response
    {
        /** @var User $actor */
        $actor = $request->user();

        $projects = $this->projectService
            ->visibleProjectsQuery($actor)
            ->withCount('requirements')
            ->withAvg('requirements as average_progress', 'progress')
            ->orderByDesc('created_at')
            ->get();

        $selectedProject = null;
        if (is_numeric($request->query('project_id'))) {
            $selectedProject = $projects->firstWhere('id', (int) $request->query('project_id'));
        }

        $selectedProject ??= $projects->first();

        $dashboard = $selectedProject instanceof Project
            ? $this->dashboardService->getProjectDashboard($selectedProject)
            : null;

        return Inertia::render('dashboard', [
            'projects' => $projects,
            'selectedProjectId' => $selectedProject?->id,
            'dashboard' => $dashboard,
        ]);
    }
}
