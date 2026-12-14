<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Services\DashboardService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class ProjectDashboardController extends Controller
{
    public function __construct(private readonly DashboardService $dashboardService) {}

    public function show(Project $project): JsonResponse
    {
        Gate::authorize('view', $project);

        return response()->json([
            'data' => $this->dashboardService->getProjectDashboard($project),
        ]);
    }
}
