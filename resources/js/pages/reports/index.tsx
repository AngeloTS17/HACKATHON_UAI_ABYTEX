import { Head, router } from '@inertiajs/react';
import { BarChart3, Download, Filter, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';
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

    return (
        <>
            <Head title="Reportes" />
            <div className="space-y-6">
                <PageHeader
                    title="Reportes de trazabilidad"
                    description="Consulta avances históricos por rango de fechas (America/Lima) y exporta exactamente los mismos registros a Excel."
                    actions={
                        <Button asChild>
                            <a href={exportUrl}>
                                <Download className="mr-1.5 size-4" />
                                Exportar a Excel (.xlsx)
                            </a>
                        </Button>
                    }
                />

                <Card className="rounded-xl border shadow-xs">
                    <CardContent className="p-5">
                        <form
                            onSubmit={applyFilters}
                            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6"
                        >
                            <div className="space-y-1.5">
                                <Label>Proyecto</Label>
                                <Select
                                    value={projectId}
                                    onValueChange={setProjectId}
                                >
                                    <SelectTrigger className="h-9">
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

                            <div className="space-y-1.5">
                                <Label>Estado actual</Label>
                                <Select
                                    value={status}
                                    onValueChange={setStatus}
                                >
                                    <SelectTrigger className="h-9">
                                        <SelectValue placeholder="Todos" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Todos
                                        </SelectItem>
                                        {(
                                            Object.keys(
                                                REQUIREMENT_STATUS_MAP,
                                            ) as RequirementStatus[]
                                        ).map((key) => (
                                            <SelectItem key={key} value={key}>
                                                {
                                                    REQUIREMENT_STATUS_MAP[key]
                                                        .label
                                                }
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <Label>Prioridad</Label>
                                <Select
                                    value={priority}
                                    onValueChange={setPriority}
                                >
                                    <SelectTrigger className="h-9">
                                        <SelectValue placeholder="Todas" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Todas
                                        </SelectItem>
                                        {(
                                            Object.keys(
                                                REQUIREMENT_PRIORITY_MAP,
                                            ) as RequirementPriority[]
                                        ).map((key) => (
                                            <SelectItem key={key} value={key}>
                                                {
                                                    REQUIREMENT_PRIORITY_MAP[
                                                        key
                                                    ].label
                                                }
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="date_from">Desde</Label>
                                <Input
                                    id="date_from"
                                    type="date"
                                    value={dateFrom}
                                    onChange={(e) =>
                                        setDateFrom(e.target.value)
                                    }
                                    className="h-9"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="date_to">Hasta</Label>
                                <Input
                                    id="date_to"
                                    type="date"
                                    value={dateTo}
                                    onChange={(e) => setDateTo(e.target.value)}
                                    className="h-9"
                                />
                            </div>

                            <div className="flex items-end gap-2">
                                <Button
                                    type="submit"
                                    size="sm"
                                    className="h-9 flex-1"
                                >
                                    <Filter className="mr-1.5 size-4" />
                                    Filtrar
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    className="h-9 w-9"
                                    aria-label="Limpiar filtros"
                                    onClick={resetFilters}
                                >
                                    <RotateCcw className="size-4" />
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {rows.data.length === 0 ? (
                    <EmptyState
                        icon={BarChart3}
                        title="No se encontraron resultados"
                        description="No hay avances registrados para los filtros seleccionados."
                        action={
                            <Button variant="outline" onClick={resetFilters}>
                                Limpiar filtros
                            </Button>
                        }
                    />
                ) : (
                    <Card className="rounded-xl border shadow-xs">
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-border bg-secondary/60 text-xs font-medium text-muted-foreground">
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
                                    <tbody className="divide-y divide-border/60">
                                        {rows.data.map((row) => (
                                            <tr
                                                key={row.update_id}
                                                className="hover:bg-accent/40"
                                            >
                                                <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                                                    {row.recorded_at}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="text-xs font-semibold text-primary">
                                                        {row.requirement_code}
                                                    </div>
                                                    <div className="max-w-xs truncate text-sm font-medium text-foreground">
                                                        {row.requirement_title}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="max-w-xs truncate font-medium text-foreground">
                                                        {row.update_title}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {row.recorded_by} ·{' '}
                                                        {row.evidences_count}{' '}
                                                        evidencias
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-semibold text-primary tabular-nums">
                                                        {
                                                            row.historical_previous_progress
                                                        }
                                                        % →{' '}
                                                        {
                                                            row.historical_new_progress
                                                        }
                                                        %
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        <RequirementStatusBadge
                                                            status={
                                                                row.current_status
                                                            }
                                                        />
                                                        <span className="text-xs font-medium tabular-nums">
                                                            (
                                                            {
                                                                row.current_progress
                                                            }
                                                            %)
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <RequirementPriorityBadge
                                                        priority={row.priority}
                                                    />
                                                </td>
                                                <td className="px-4 py-3 text-right text-xs font-semibold tabular-nums">
                                                    {row.open_risks_count}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 px-4 py-3 text-xs text-muted-foreground">
                                <span>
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
                                            router.get('/reports/traceability', {
                                                ...buildParams(),
                                                page: rows.current_page - 1,
                                            })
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
                                            router.get('/reports/traceability', {
                                                ...buildParams(),
                                                page: rows.current_page + 1,
                                            })
                                        }
                                    >
                                        Siguiente
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}

ReportsIndex.layout = {
    breadcrumbs: [{ title: 'Reportes', href: '/reports/traceability' }],
};
