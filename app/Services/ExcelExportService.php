<?php

namespace App\Services;

use App\Models\RequirementUpdate;
use App\Models\User;
use Illuminate\Support\Str;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Writer\XLSX\Writer;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ExcelExportService
{
    public function __construct(private readonly TraceabilityReportService $reportService) {}

    /**
     * Exports the exact same authorized and filtered traceability dataset to an XLSX file.
     *
     * @param  array<string, mixed>  $filters
     */
    public function exportTraceability(User $actor, array $filters): BinaryFileResponse
    {
        $query = $this->reportService->buildActivityQuery($actor, $filters);

        $tempDir = storage_path('app/private/exports');
        if (! is_dir($tempDir)) {
            mkdir($tempDir, 0755, true);
        }

        $filePath = $tempDir.DIRECTORY_SEPARATOR.'traceability-'.Str::uuid()->toString().'.xlsx';

        $writer = new Writer;
        $writer->openToFile($filePath);

        $writer->addRow(Row::fromValues([
            'Fecha registro (America/Lima)',
            'Proyecto',
            'Código Requerimiento',
            'Título Requerimiento',
            'Categoría',
            'Prioridad',
            'Responsable asignado',
            'Registrado por',
            'Título del avance',
            'Descripción del avance',
            'Avance anterior (%)',
            'Avance registrado (%)',
            'Estado anterior',
            'Estado registrado',
            'Avance actual (%)',
            'Estado actual',
            'Horas registradas',
            'Evidencias adjuntas',
            'Riesgos abiertos',
        ]));

        $query->chunk(500, function ($updates) use ($writer): void {
            /** @var RequirementUpdate $update */
            foreach ($updates as $update) {
                $row = $this->reportService->formatRow($update);

                $writer->addRow(Row::fromValues([
                    (string) $row['recorded_at'],
                    "{$row['project_code']} — {$row['project_name']}",
                    (string) $row['requirement_code'],
                    (string) $row['requirement_title'],
                    (string) $row['category'],
                    (string) $row['priority'],
                    (string) $row['assignee'],
                    (string) $row['recorded_by'],
                    (string) $row['update_title'],
                    (string) $row['update_description'],
                    (int) $row['historical_previous_progress'],
                    (int) $row['historical_new_progress'],
                    (string) $row['historical_previous_status'],
                    (string) $row['historical_new_status'],
                    (int) $row['current_progress'],
                    (string) $row['current_status'],
                    $row['hours_spent'] !== null ? (float) $row['hours_spent'] : '',
                    (int) $row['evidences_count'],
                    (int) $row['open_risks_count'],
                ]));
            }
        });

        $writer->close();

        $downloadName = 'abytex-traceability-'.now('America/Lima')->format('Ymd-His').'.xlsx';

        return response()
            ->download($filePath, $downloadName, [
                'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'X-Content-Type-Options' => 'nosniff',
            ])
            ->deleteFileAfterSend(true);
    }
}
