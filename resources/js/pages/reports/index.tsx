import { Head, router } from '@inertiajs/react';
import {
    ArrowRight,
    BarChart3,
    Clock,
    Download,
    FileSpreadsheet,
    Filter,
    Layers,
    RotateCcw,
} from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { ModuleHero } from '@/components/shared/module-hero';
import {
    RequirementPriorityBadge,
    RequirementStatusBadge,
} from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    REQUIREMENT_PRIORITY_MAP,
    REQUIREMENT_STATUS_MAP,
    formatDateTimeLima,
} from '@/lib/domain';
import { cn } from '@/lib/utils';
import type {
    Paginated,
    ProjectItem,
    RequirementPriority,
    RequirementStatus,
    TraceabilityRow,
} from '@/types/domain';

type ReportsIndexProps = {
    rows: Paginated<TraceabilityRow>;
    projects: Pick<ProjectItem, 'id' | 'code' | 'name'>[];
    filters: {
        project_id: string;
        status: string;
        priority: string;
        date_from: string;
        date_to: string;
    };
    generatedAt: string;
};

export default function ReportsIndex({
    rows,
    projects,
    filters,
    generatedAt,
}: ReportsIndexProps) {
    const [projectId, setProjectId] = useState(filters.project_id || 'all');
    const [status, setStatus] = useState(filters.status || 'all');
    const [priority, setPriority] = useState(filters.priority || 'all');
    const [dateFrom, setDateFrom] = useState(filters.date_from);
    const [dateTo, setDateTo] = useState(filters.date_to);

    const buildParams = () => ({
        project_id: projectId !== 'all' ? projectId : undefined,
        status: status !== 'all' ? status : undefined,
        priority: priority !== 'all' ? priority : undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
    });

    const applyFilters = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/reports/traceability', buildParams(), {
            preserveState: true,
            replace: true,
        });
    };

    const resetFilters = () => {
        setProjectId('all');
        setStatus('all');
        setPriority('all');
        setDateFrom('');
        setDateTo('');
        router.get('/reports/traceability', {}, { replace: true });
    };

    const exportUrl = (() => {
        const params = new URLSearchParams();
        const raw = buildParams();
        Object.entries(raw).forEach(([k, v]) => {
            if (v) {
                params.set(k, v);
            }
        });
        const qs = params.toString();
        return qs
            ? `/reports/traceability/export?${qs}`
            : '/reports/traceability/export';
    })();

    const hasActiveFilters = Boolean(
        filters.project_id ||
        filters.status ||
        filters.priority ||
        filters.date_from ||
        filters.date_to,
    );

    return (
        <>
            <Head title="Reportes" />
            <div className="space-y-6">
                <ModuleHero
                    title="Reportes de trazabilidad"
                    description="Consulta avances históricos por rango de fechas (America/Lima) y exporta exactamente los mismos registros a Excel."
                    actions={
                        <Button
                            asChild
                            size="sm"
                            className="bg-white font-semibold text-[#074559] hover:bg-[#eaf2f5] focus-visible:outline-white"
                        >
                            <a href={exportUrl}>
                                <Download
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                <span>Exportar a Excel (.xlsx)</span>
                            </a>
                        </Button>
                    }
                    stats={[
                        {
                            label: 'Registros filtrados',
                            value: rows.total,
                            subtext: hasActiveFilters
                                ? 'Con filtros activos'
                                : 'Histórico completo',
                            icon: FileSpreadsheet,
                        },
                        {
                            label: 'Página actual',
                            value: `${rows.current_page}/${rows.last_page}`,
                            subtext: `${rows.data.length} filas visibles`,
                            icon: Layers,
                        },
                        {
                            label: 'Zona horaria',
                            value: 'Lima',
                            subtext: 'America/Lima (UTC-5)',
                            icon: Clock,
                            tone: 'success',
                        },
                    ]}
                />

                <Card className="gap-0 overflow-hidden rounded-xl border border-border bg-card py-0 shadow-none">
                    <form
                        onSubmit={applyFilters}
                        className="grid grid-cols-1 items-end gap-4 border-b border-border-subtle bg-surface-soft/75 p-4 sm:grid-cols-2 lg:grid-cols-3"
                    >
                        <div className="min-w-0 space-y-1.5">
                            <Label htmlFor="report_project_id">Proyecto</Label>
                            <Select
                                value={projectId}
                                onValueChange={setProjectId}
                            >
                                <SelectTrigger
                                    id="report_project_id"
                                    className="h-9 bg-card"
                                >
                                    <SelectValue placeholder="Todos" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Todos los proyectos
                                    </SelectItem>
                                    {projects.map((p) => (
                                        <SelectItem
                                            key={p.id}
                                            value={String(p.id)}
                                        >
                                            {p.code} — {p.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="min-w-0 space-y-1.5">
                            <Label htmlFor="report_status">Estado actual</Label>
                            <Select value={status} onValueChange={setStatus}>
                                <SelectTrigger
                                    id="report_status"
                                    className="h-9 bg-card"
                                >
                                    <SelectValue placeholder="Todos" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Todos</SelectItem>
                                    {(
                                        Object.keys(
                                            REQUIREMENT_STATUS_MAP,
                                        ) as RequirementStatus[]
                                    ).map((key) => (
                                        <SelectItem key={key} value={key}>
                                            {REQUIREMENT_STATUS_MAP[key].label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="min-w-0 space-y-1.5">
                            <Label htmlFor="report_priority">Prioridad</Label>
                            <Select
                                value={priority}
                                onValueChange={setPriority}
                            >
                                <SelectTrigger
                                    id="report_priority"
                                    className="h-9 bg-card"
                                >
                                    <SelectValue placeholder="Todas" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Todas</SelectItem>
                                    {(
                                        Object.keys(
                                            REQUIREMENT_PRIORITY_MAP,
                                        ) as RequirementPriority[]
                                    ).map((key) => (
                                        <SelectItem key={key} value={key}>
                                            {
                                                REQUIREMENT_PRIORITY_MAP[key]
                                                    .label
                                            }
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="min-w-0 space-y-1.5">
                            <Label htmlFor="date_from">Desde</Label>
                            <Input
                                id="date_from"
                                type="date"
                                value={dateFrom}
                                onChange={(e) => setDateFrom(e.target.value)}
                                className="h-9"
                            />
                        </div>

                        <div className="min-w-0 space-y-1.5">
                            <Label htmlFor="date_to">Hasta</Label>
                            <Input
                                id="date_to"
                                type="date"
                                value={dateTo}
                                onChange={(e) => setDateTo(e.target.value)}
                                className="h-9"
                            />
                        </div>

                        <div className="flex min-w-0 items-center gap-2">
                            <Button
                                type="submit"
                                variant="secondary"
                                size="sm"
                                className="h-9 flex-1 border border-primary/25 bg-accent text-primary hover:bg-primary hover:text-primary-foreground"
                            >
                                <Filter
                                    className="size-3.5"
                                    aria-hidden="true"
                                />
                                <span>Filtrar</span>
                            </Button>
                            {hasActiveFilters && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    className="h-9 w-9 shrink-0"
                                    aria-label="Limpiar filtros"
                                    title="Limpiar filtros"
                                    onClick={resetFilters}
                                >
                                    <RotateCcw
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </Button>
                            )}
                        </div>
                    </form>

                    {rows.data.length === 0 ? (
                        <div className="p-6">
                            <EmptyState
                                icon={BarChart3}
                                title="No se encontraron resultados"
                                description="No hay avances registrados para los filtros seleccionados."
                                action={
                                    <Button
                                        variant="outline"
                                        onClick={resetFilters}
                                    >
                                        Limpiar filtros
                                    </Button>
                                }
                            />
                        </div>
                    ) : (
                        <CardContent className="p-0">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-card px-4 py-2.5 text-xs text-muted-foreground">
                                <span className="tabular-nums">
                                    <strong className="font-semibold text-ink">
                                        {rows.total}
                                    </strong>{' '}
                                    {rows.total === 1
                                        ? 'registro coincide'
                                        : 'registros coinciden'}{' '}
                                    con los filtros actuales y se incluirán en
                                    la exportación Excel.
                                </span>
                                <span className="tabular-nums">
                                    Generado: {formatDateTimeLima(generatedAt)}
                                </span>
                            </div>

                            <div
                                role="region"
                                aria-label="Registros de trazabilidad"
                                tabIndex={0}
                                className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary"
                            >
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-border bg-surface-soft/50 text-xs font-medium text-muted-foreground">
                                            <th className="px-4 py-3">Fecha</th>
                                            <th className="px-4 py-3">
                                                Requerimiento
                                            </th>
                                            <th className="px-4 py-3">
                                                Avance registrado
                                            </th>
                                            <th className="px-4 py-3">
                                                Histórico
                                            </th>
                                            <th className="px-4 py-3">
                                                Estado actual
                                            </th>
                                            <th className="px-4 py-3">
                                                Prioridad
                                            </th>
                                            <th className="px-4 py-3 text-right">
                                                Riesgos
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border-subtle">
                                        {rows.data.map((row) => (
                                            <tr
                                                key={row.update_id}
                                                className="transition-colors duration-150 hover:bg-surface-hover/55"
                                            >
                                                <td className="px-4 py-3.5 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                                                    {row.recorded_at}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <div className="space-y-0.5">
                                                        <span className="block font-mono text-xs font-semibold text-primary">
                                                            {
                                                                row.requirement_code
                                                            }
                                                        </span>
                                                        <span
                                                            title={
                                                                row.requirement_title
                                                            }
                                                            className="block max-w-xs truncate text-sm font-medium text-ink"
                                                        >
                                                            {
                                                                row.requirement_title
                                                            }
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <div
                                                        title={row.update_title}
                                                        className="max-w-xs truncate font-medium text-ink"
                                                    >
                                                        {row.update_title}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground tabular-nums">
                                                        {row.recorded_by} ·{' '}
                                                        {row.evidences_count}{' '}
                                                        evidencias
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 whitespace-nowrap">
                                                    <span className="inline-flex items-center gap-1 rounded-md border border-status-info-border bg-status-info-bg px-2 py-0.5 text-xs font-semibold text-primary tabular-nums">
                                                        <span>
                                                            {
                                                                row.historical_previous_progress
                                                            }
                                                            %
                                                        </span>
                                                        <ArrowRight
                                                            className="size-3"
                                                            aria-hidden="true"
                                                        />
                                                        <span>
                                                            {
                                                                row.historical_new_progress
                                                            }
                                                            %
                                                        </span>
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5 whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        <RequirementStatusBadge
                                                            status={
                                                                row.current_status
                                                            }
                                                        />
                                                        <span className="text-xs font-medium text-muted-foreground tabular-nums">
                                                            (
                                                            {
                                                                row.current_progress
                                                            }
                                                            %)
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 whitespace-nowrap">
                                                    <RequirementPriorityBadge
                                                        priority={row.priority}
                                                    />
                                                </td>
                                                <td
                                                    className={cn(
                                                        'px-4 py-3.5 text-right text-xs font-semibold tabular-nums',
                                                        row.open_risks_count > 0
                                                            ? 'text-status-warning-fg'
                                                            : 'text-muted-foreground',
                                                    )}
                                                >
                                                    {row.open_risks_count}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle bg-surface-soft/45 px-4 py-3 text-xs text-muted-foreground">
                                <span role="status" className="tabular-nums">
                                    Mostrando {rows.from ?? 0}–{rows.to ?? 0} de{' '}
                                    {rows.total} registros · Generado:{' '}
                                    {formatDateTimeLima(generatedAt)}
                                </span>
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        disabled={rows.current_page <= 1}
                                        onClick={() =>
                                            router.get(
                                                '/reports/traceability',
                                                {
                                                    ...buildParams(),
                                                    page: rows.current_page - 1,
                                                },
                                            )
                                        }
                                    >
                                        Anterior
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        disabled={
                                            rows.current_page >= rows.last_page
                                        }
                                        onClick={() =>
                                            router.get(
                                                '/reports/traceability',
                                                {
                                                    ...buildParams(),
                                                    page: rows.current_page + 1,
                                                },
                                            )
                                        }
                                    >
                                        Siguiente
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    )}
                </Card>
            </div>
        </>
    );
}

ReportsIndex.layout = {
    breadcrumbs: [{ title: 'Reportes', href: '/reports/traceability' }],
};
