<?php

namespace App\Http\Controllers;

use App\Http\Requests\Reports\TraceabilityReportFilterRequest;
use App\Models\RequirementUpdate;
use App\Models\User;
use App\Services\ExcelExportService;
use App\Services\TraceabilityReportService;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class TraceabilityReportController extends Controller
{
    public function __construct(
        private readonly TraceabilityReportService $reportService,
        private readonly ExcelExportService $excelExportService,
    ) {}

    public function index(TraceabilityReportFilterRequest $request): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $validated = $request->validated();
        $perPage = isset($validated['per_page']) && is_numeric($validated['per_page'])
            ? (int) $validated['per_page']
            : 25;

        $paginator = $this->reportService
            ->buildActivityQuery($actor, $validated)
            ->paginate($perPage);

        $paginator->through(
            fn (RequirementUpdate $update): array => $this->reportService->formatRow($update),
        );

        return response()->json([
            'filters' => $validated,
            'timezone' => 'America/Lima',
            'generated_at' => now('America/Lima')->toIso8601String(),
            ...$paginator->toArray(),
        ]);
    }

    public function export(TraceabilityReportFilterRequest $request): BinaryFileResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        return $this->excelExportService->exportTraceability($actor, $request->validated());
    }
}
