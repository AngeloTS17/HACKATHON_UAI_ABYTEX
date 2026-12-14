<?php

namespace App\Http\Controllers;

use App\Http\Requests\Reports\TraceabilityReportFilterRequest;
use App\Models\RequirementUpdate;
use App\Models\User;
use App\Services\ExcelExportService;
use App\Services\ProjectService;
use App\Services\TraceabilityReportService;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class TraceabilityReportController extends Controller
{
    public function __construct(
        private readonly TraceabilityReportService $reportService,
        private readonly ExcelExportService $excelExportService,
        private readonly ProjectService $projectService,
    ) {}

    public function index(TraceabilityReportFilterRequest $request): JsonResponse|Response
    {
        /** @var User $actor */
        $actor = $request->user();

        $validated = $request->validated();
        $perPage = isset($validated['per_page']) && is_numeric($validated['per_page'])
            ? (int) $validated['per_page']
            : 25;

        $paginator = $this->reportService
            ->buildActivityQuery($actor, $validated)
            ->paginate($perPage)
            ->withQueryString();

        $paginator->through(
            fn (RequirementUpdate $update): array => $this->reportService->formatRow($update),
        );

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json([
                'filters' => $validated,
                'timezone' => 'America/Lima',
                'generated_at' => now('America/Lima')->toIso8601String(),
                ...$paginator->toArray(),
            ]);
        }

        $projects = $this->projectService
            ->visibleProjectsQuery($actor)
            ->orderBy('name')
            ->get(['id', 'code', 'name']);

        return Inertia::render('reports/index', [
            'rows' => $paginator,
            'projects' => $projects,
            'filters' => [
                'project_id' => (string) ($validated['project_id'] ?? ''),
                'status' => (string) ($validated['status'] ?? ''),
                'priority' => (string) ($validated['priority'] ?? ''),
                'date_from' => (string) ($validated['date_from'] ?? ''),
                'date_to' => (string) ($validated['date_to'] ?? ''),
            ],
            'generatedAt' => now('America/Lima')->toIso8601String(),
        ]);
    }

    public function export(TraceabilityReportFilterRequest $request): BinaryFileResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        return $this->excelExportService->exportTraceability($actor, $request->validated());
    }
}
