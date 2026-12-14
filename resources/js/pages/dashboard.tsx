import { Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle2,
    ClipboardList,
    FolderKanban,
    RefreshCw,
    TrendingUp,
} from 'lucide-react';
import { useEffect } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';
import { ProgressDisplay } from '@/components/shared/progress-display';
import { RequirementStatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    REQUIREMENT_STATUS_MAP,
    formatDateTimeLima,
} from '@/lib/domain';
import type {
    DashboardData,
    ProjectItem,
    RequirementStatus,
} from '@/types/domain';

type DashboardPageProps = {
    projects: ProjectItem[];
    selectedProjectId: number | null;
    dashboard: DashboardData | null;
};

export default function Dashboard({
    projects,
    selectedProjectId,
    dashboard,
}: DashboardPageProps) {
    useEffect(() => {
        if (!selectedProjectId) {
            return;
        }
        const interval = window.setInterval(() => {
            if (document.visibilityState === 'visible') {
                router.reload({ only: ['dashboard'] });
            }
        }, 10000);

        return () => window.clearInterval(interval);
    }, [selectedProjectId]);

    const handleProjectChange = (projectId: string) => {
        router.get(
            '/dashboard',
            { project_id: projectId },
            { preserveState: true, replace: true },
        );
    };

    const activeRisksCount = dashboard
        ? (dashboard.risks.by_status.open ?? 0) +
          (dashboard.risks.by_status.monitoring ?? 0)
        : 0;

    return (
        <>
            <Head title="Dashboard" />
            <div className="space-y-6">
                <PageHeader
                    title="Dashboard"
                    description="Resumen operativo de requerimientos, avances históricos y matriz de riesgos."
                    actions={
                        projects.length > 0 ? (
                            <div className="flex flex-wrap items-center gap-2">
                                <Select
                                    value={
                                        selectedProjectId
                                            ? String(selectedProjectId)
                                            : undefined
                                    }
                                    onValueChange={handleProjectChange}
                                >
                                    <SelectTrigger className="h-9 w-64 bg-card">
                                        <SelectValue placeholder="Seleccionar proyecto" />
                                    </SelectTrigger>
                                    <SelectContent>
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
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                        router.reload({ only: ['dashboard'] })
                                    }
                                >
                                    <RefreshCw className="mr-1.5 size-4" />
                                    Actualizar
                                </Button>
                            </div>
                        ) : undefined
                    }
                />

                {!dashboard ? (
                    <EmptyState
                        icon={FolderKanban}
                        title="No tienes proyectos asignados"
                        description="Cuando formes parte de un proyecto activo podrás consultar aquí sus indicadores, avances y riesgos."
                        action={
                            <Button asChild>
                                <Link href="/projects">Ir a Proyectos</Link>
                            </Button>
                        }
                    />
                ) : (
                    <>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <Card className="rounded-xl border shadow-xs">
                                <CardContent className="flex items-center gap-4 p-5">
                                    <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
                                        <ClipboardList className="size-5" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-semibold text-foreground tabular-nums">
                                            {
                                                dashboard.summary
                                                    .total_requirements
                                            }
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Requerimientos totales
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="rounded-xl border shadow-xs">
                                <CardContent className="flex items-center gap-4 p-5">
                                    <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
                                        <TrendingUp className="size-5" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-semibold text-foreground tabular-nums">
                                            {Math.round(
                                                dashboard.summary
                                                    .average_progress,
                                            )}
                                            %
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Avance funcional promedio
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="rounded-xl border shadow-xs">
                                <CardContent className="flex items-center gap-4 p-5">
                                    <div className="flex size-10 items-center justify-center rounded-lg bg-[#dcfce7] text-[#166534]">
                                        <CheckCircle2 className="size-5" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-semibold text-foreground tabular-nums">
                                            {
                                                dashboard.summary
                                                    .closed_requirements
                                            }
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Requerimientos cerrados
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="rounded-xl border shadow-xs">
                                <CardContent className="flex items-center gap-4 p-5">
                                    <div className="flex size-10 items-center justify-center rounded-lg bg-[#fef3c7] text-[#92400e]">
                                        <AlertTriangle className="size-5" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-semibold text-foreground tabular-nums">
                                            {activeRisksCount}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Riesgos activos
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="grid gap-6 lg:grid-cols-12">
                            <Card className="rounded-xl border shadow-xs lg:col-span-7">
                                <CardHeader className="flex flex-row items-center justify-between pb-3">
                                    <CardTitle className="text-base font-semibold text-foreground">
                                        Distribución por estado
                                    </CardTitle>
                                    <Link
                                        href={`/requirements?project_id=${dashboard.project.id}`}
                                        className="text-xs font-medium text-primary hover:underline"
                                    >
                                        Ver requerimientos →
                                    </Link>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {(
                                        Object.keys(
                                            REQUIREMENT_STATUS_MAP,
                                        ) as RequirementStatus[]
                                    ).map((statusKey) => {
                                        const count =
                                            dashboard.requirements_by_status[
                                                statusKey
                                            ] ?? 0;
                                        const pct =
                                            dashboard.summary
                                                .total_requirements > 0
                                                ? (count /
                                                      dashboard.summary
                                                          .total_requirements) *
                                                  100
                                                : 0;
                                        return (
                                            <div
                                                key={statusKey}
                                                className="space-y-1"
                                            >
                                                <div className="flex items-center justify-between text-xs">
                                                    <RequirementStatusBadge
                                                        status={statusKey}
                                                    />
                                                    <span className="font-medium text-foreground tabular-nums">
                                                        {count}
                                                    </span>
                                                </div>
                                                <ProgressDisplay
                                                    value={pct}
                                                    showValue={false}
                                                />
                                            </div>
                                        );
                                    })}
                                </CardContent>
                            </Card>

                            <Card className="rounded-xl border shadow-xs lg:col-span-5">
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base font-semibold text-foreground">
                                        Mapa de calor de riesgos activos
                                    </CardTitle>
                                    <p className="text-xs text-muted-foreground">
                                        Probabilidad (vertical 5→1) × Impacto
                                        (horizontal 1→5)
                                    </p>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-5 gap-1.5">
                                        {[5, 4, 3, 2, 1].map((prob) =>
                                            [1, 2, 3, 4, 5].map((imp) => {
                                                const key = `${prob}x${imp}`;
                                                const count =
                                                    dashboard.risks
                                                        .active_heatmap[key] ??
                                                    0;
                                                const score = prob * imp;
                                                const tone =
                                                    score >= 17
                                                        ? 'bg-[#fee2e2] text-[#b91c1c]'
                                                        : score >= 10
                                                          ? 'bg-[#fef3c7] text-[#92400e]'
                                                          : score >= 5
                                                            ? 'bg-[#e8f2f4] text-[#074559]'
                                                            : 'bg-[#f1f5f9] text-[#475569]';
                                                return (
                                                    <div
                                                        key={key}
                                                        title={`Probabilidad ${prob} × Impacto ${imp} = ${score}`}
                                                        className={`flex h-11 flex-col items-center justify-center rounded-lg border border-border/60 text-xs font-semibold tabular-nums ${tone}`}
                                                    >
                                                        <span>
                                                            {count > 0
                                                                ? count
                                                                : '·'}
                                                        </span>
                                                    </div>
                                                );
                                            }),
                                        )}
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                                        <div>
                                            Críticos (17–25):{' '}
                                            <strong className="text-foreground">
                                                {
                                                    dashboard.risks.by_severity
                                                        .critical
                                                }
                                            </strong>
                                        </div>
                                        <div>
                                            Altos (10–16):{' '}
                                            <strong className="text-foreground">
                                                {
                                                    dashboard.risks.by_severity
                                                        .high
                                                }
                                            </strong>
                                        </div>
                                        <div>
                                            Moderados (5–9):{' '}
                                            <strong className="text-foreground">
                                                {
                                                    dashboard.risks.by_severity
                                                        .moderate
                                                }
                                            </strong>
                                        </div>
                                        <div>
                                            Bajos (1–4):{' '}
                                            <strong className="text-foreground">
                                                {
                                                    dashboard.risks.by_severity
                                                        .low
                                                }
                                            </strong>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <Card className="rounded-xl border shadow-xs">
                            <CardHeader className="flex flex-row items-center justify-between pb-3">
                                <div>
                                    <CardTitle className="text-base font-semibold text-foreground">
                                        Actividad reciente del proyecto
                                    </CardTitle>
                                    <p className="text-xs text-muted-foreground">
                                        Última actualización:{' '}
                                        {formatDateTimeLima(
                                            dashboard.generated_at,
                                        )}
                                    </p>
                                </div>
                                <Link
                                    href={`/reports/traceability?project_id=${dashboard.project.id}`}
                                    className="text-xs font-medium text-primary hover:underline"
                                >
                                    Ver reporte completo →
                                </Link>
                            </CardHeader>
                            <CardContent>
                                {dashboard.recent_updates.length === 0 ? (
                                    <p className="py-6 text-center text-sm text-muted-foreground">
                                        Aún no se registran avances en este
                                        proyecto.
                                    </p>
                                ) : (
                                    <div className="divide-y divide-border/60">
                                        {dashboard.recent_updates.map(
                                            (update) => (
                                                <div
                                                    key={update.id}
                                                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                                                >
                                                    <div className="min-w-0 flex-1 space-y-0.5">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            {update.requirement && (
                                                                <Link
                                                                    href={`/requirements/${update.requirement.id}`}
                                                                    className="text-xs font-semibold text-primary hover:underline"
                                                                >
                                                                    {
                                                                        update
                                                                            .requirement
                                                                            .code
                                                                    }
                                                                </Link>
                                                            )}
                                                            <span className="text-sm font-medium text-foreground">
                                                                {update.title}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-muted-foreground">
                                                            {update.user
                                                                ?.name ??
                                                                'Sistema'}{' '}
                                                            ·{' '}
                                                            {formatDateTimeLima(
                                                                update.created_at,
                                                            )}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-semibold text-primary tabular-nums">
                                                            {
                                                                update.previous_progress
                                                            }
                                                            % →{' '}
                                                            {
                                                                update.new_progress
                                                            }
                                                            %
                                                        </span>
                                                        <RequirementStatusBadge
                                                            status={
                                                                update.new_status
                                                            }
                                                        />
                                                    </div>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </>
                )}
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: '/dashboard' }],
};
