import { Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    BarChart3,
    CheckCircle2,
    ChevronRight,
    ClipboardList,
    FolderKanban,
    Pause,
    Play,
    RefreshCw,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';
import {
    ProjectStatusBadge,
    RequirementStatusBadge,
} from '@/components/shared/status-badge';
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
    REQUIREMENT_PRIORITY_MAP,
    REQUIREMENT_STATUS_MAP,
    SEMANTIC_DOT_CLASSES,
    formatDateTimeLima,
} from '@/lib/domain';
import { cn } from '@/lib/utils';
import type {
    DashboardData,
    ProjectItem,
    RequirementPriority,
    RequirementStatus,
} from '@/types/domain';

type DashboardPageProps = {
    projects: ProjectItem[];
    selectedProjectId: number | null;
    dashboard: DashboardData | null;
};

type SelectedHeatmapCell = {
    prob: number;
    imp: number;
    count: number;
    score: number;
};

const STACK_BAR_COLORS: Record<RequirementStatus, string> = {
    pending: 'bg-[#64748b]',
    analysis: 'bg-[#0d7490]',
    in_progress: 'bg-[#074559]',
    in_review: 'bg-[#8a4b08]',
    ready: 'bg-[#0d7490]',
    deployed: 'bg-[#14532d]',
    validation: 'bg-[#8a4b08]',
    closed: 'bg-[#14532d]',
};

const PRIORITY_ORDER: RequirementPriority[] = [
    'critical',
    'high',
    'medium',
    'low',
];

function getInitials(name: string | undefined): string {
    if (!name) {
        return 'SY';
    }
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export default function Dashboard({
    projects,
    selectedProjectId,
    dashboard,
}: DashboardPageProps) {
    const [autoRefresh, setAutoRefresh] = useState(true);
    const [activeCell, setActiveCell] = useState<SelectedHeatmapCell | null>(
        null,
    );
    const reduceMotion = useReducedMotion() ?? false;

    useEffect(() => {
        setActiveCell(null);
    }, [selectedProjectId]);

    useEffect(() => {
        if (!selectedProjectId || !autoRefresh) {
            return;
        }
        const interval = window.setInterval(() => {
            if (document.visibilityState === 'visible') {
                router.reload({ only: ['dashboard'] });
            }
        }, 10000);

        return () => window.clearInterval(interval);
    }, [selectedProjectId, autoRefresh]);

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

    const totalRequirements = dashboard?.summary.total_requirements ?? 0;
    const assignedRequirements = dashboard?.summary.assigned_requirements ?? 0;
    const completedProgressRequirements =
        dashboard?.summary.completed_progress_requirements ?? 0;
    const closedRequirements = dashboard?.summary.closed_requirements ?? 0;
    const closureRate =
        totalRequirements > 0
            ? Math.round((closedRequirements / totalRequirements) * 100)
            : 0;
    const avgProgress = dashboard
        ? Math.max(
              0,
              Math.min(100, Math.round(dashboard.summary.average_progress)),
          )
        : 0;
    const criticalOrHighRisks = dashboard
        ? dashboard.risks.by_severity.critical +
          dashboard.risks.by_severity.high
        : 0;

    const statusKeys = Object.keys(
        REQUIREMENT_STATUS_MAP,
    ) as RequirementStatus[];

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
                                    <SelectTrigger
                                        aria-label="Seleccionar proyecto"
                                        className="h-9 w-full bg-card sm:w-64"
                                    >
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
                                    aria-pressed={autoRefresh}
                                    title={
                                        autoRefresh
                                            ? 'Pausar actualización automática cada 10 segundos'
                                            : 'Reanudar actualización automática cada 10 segundos'
                                    }
                                    onClick={() =>
                                        setAutoRefresh((prev) => !prev)
                                    }
                                >
                                    {autoRefresh ? (
                                        <Pause
                                            className="size-3.5 text-brand-secondary"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Play
                                            className="size-3.5 text-muted-foreground"
                                            aria-hidden="true"
                                        />
                                    )}
                                    <span>
                                        {autoRefresh ? 'Auto 10s' : 'Pausado'}
                                    </span>
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                        router.reload({ only: ['dashboard'] })
                                    }
                                >
                                    <RefreshCw
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                    <span>Actualizar</span>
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
                    <motion.div
                        key={dashboard.project.id}
                        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: 0.25,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                        className="space-y-6"
                    >
                        <section
                            aria-label="Resumen ejecutivo del proyecto"
                            className="relative overflow-hidden rounded-2xl border border-[#0b5870]/40 bg-[#074559] p-5 text-white md:p-6 dark:bg-[#0c3140]"
                        >
                            <svg
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.12]"
                                viewBox="0 0 960 280"
                                preserveAspectRatio="xMidYMid slice"
                            >
                                <defs>
                                    <pattern
                                        id="dashboard-hero-grid"
                                        width="32"
                                        height="32"
                                        patternUnits="userSpaceOnUse"
                                    >
                                        <path
                                            d="M32 0H0V32"
                                            fill="none"
                                            stroke="#67d5ec"
                                            strokeWidth="0.7"
                                        />
                                    </pattern>
                                </defs>
                                <rect
                                    width="960"
                                    height="280"
                                    fill="url(#dashboard-hero-grid)"
                                />
                                <path
                                    d="M520 40 C620 40 660 140 760 140 L900 140 M600 240 C680 240 700 140 760 140"
                                    fill="none"
                                    stroke="#67d5ec"
                                    strokeWidth="1.5"
                                />
                                <circle cx="520" cy="40" r="4" fill="#67d5ec" />
                                <circle
                                    cx="600"
                                    cy="240"
                                    r="4"
                                    fill="#67d5ec"
                                />
                                <circle
                                    cx="760"
                                    cy="140"
                                    r="5"
                                    fill="#ffffff"
                                />
                                <circle
                                    cx="900"
                                    cy="140"
                                    r="4"
                                    fill="#67d5ec"
                                />
                            </svg>

                            <div className="relative z-10 grid items-center gap-6 lg:grid-cols-12">
                                <div className="space-y-4 lg:col-span-5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="inline-flex items-center rounded-md border border-white/20 bg-white/12 px-2 py-0.5 font-mono text-xs font-semibold text-white">
                                            {dashboard.project.code}
                                        </span>
                                        <ProjectStatusBadge
                                            status={dashboard.project.status}
                                        />
                                        <span className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-2 py-0.5 text-xs font-medium text-[#cbe7f0]">
                                            <span
                                                aria-hidden="true"
                                                className={cn(
                                                    'size-1.5 rounded-full',
                                                    autoRefresh
                                                        ? 'animate-pulse bg-[#67d5ec] motion-reduce:animate-none'
                                                        : 'bg-white/60',
                                                )}
                                            />
                                            <span>
                                                {autoRefresh
                                                    ? 'En vivo · 10s'
                                                    : 'Pausado'}
                                            </span>
                                        </span>
                                    </div>

                                    <div className="space-y-1.5">
                                        <h2 className="text-2xl leading-tight font-semibold tracking-[-0.025em] text-balance text-white">
                                            {dashboard.project.name}
                                        </h2>
                                        <p className="text-xs text-[#cbe7f0] tabular-nums">
                                            Última consulta (America/Lima):{' '}
                                            {formatDateTimeLima(
                                                dashboard.generated_at,
                                            )}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                        <Button
                                            asChild
                                            size="sm"
                                            className="bg-white font-semibold text-[#074559] hover:bg-[#eaf2f5] focus-visible:outline-white"
                                        >
                                            <Link
                                                href={`/requirements?project_id=${dashboard.project.id}`}
                                            >
                                                <ClipboardList
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                                <span>Ver requerimientos</span>
                                            </Link>
                                        </Button>
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                            className="border-white/25 bg-white/10 text-white hover:border-white/40 hover:bg-white/18 hover:text-white focus-visible:outline-white"
                                        >
                                            <Link
                                                href={`/reports/traceability?project_id=${dashboard.project.id}`}
                                            >
                                                <BarChart3
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                                <span>
                                                    Reporte de trazabilidad
                                                </span>
                                            </Link>
                                        </Button>
                                    </div>
                                </div>

                                <div className="flex flex-col items-center gap-4 sm:flex-row lg:col-span-7 lg:justify-end">
                                    <div
                                        role="progressbar"
                                        aria-label="Avance funcional promedio del proyecto"
                                        aria-valuenow={avgProgress}
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                        className="relative flex size-[124px] shrink-0 items-center justify-center"
                                    >
                                        <svg
                                            viewBox="0 0 124 124"
                                            className="size-[124px] -rotate-90"
                                            aria-hidden="true"
                                        >
                                            <circle
                                                cx="62"
                                                cy="62"
                                                r="52"
                                                fill="none"
                                                stroke="rgba(255,255,255,0.16)"
                                                strokeWidth="10"
                                            />
                                            <motion.circle
                                                cx="62"
                                                cy="62"
                                                r="52"
                                                fill="none"
                                                stroke="#67d5ec"
                                                strokeWidth="10"
                                                strokeLinecap="round"
                                                initial={
                                                    reduceMotion
                                                        ? false
                                                        : { pathLength: 0 }
                                                }
                                                animate={{
                                                    pathLength:
                                                        avgProgress / 100,
                                                }}
                                                transition={{
                                                    duration: 0.7,
                                                    ease: [0.22, 1, 0.36, 1],
                                                }}
                                            />
                                        </svg>
                                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                            <span className="text-2xl leading-none font-bold tracking-[-0.02em] text-white tabular-nums">
                                                {avgProgress}%
                                            </span>
                                            <span className="mt-1 text-[11px] font-medium text-[#cbe7f0]">
                                                Avance
                                            </span>
                                        </div>
                                    </div>

                                    <div className="grid w-full flex-1 gap-3 sm:grid-cols-3">
                                        <div className="flex flex-col justify-between gap-2 rounded-xl border border-white/15 bg-white/[0.08] p-3.5">
                                            <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#cbe7f0]">
                                                <span>Requerimientos</span>
                                                <ClipboardList
                                                    className="size-4 text-[#67d5ec]"
                                                    aria-hidden="true"
                                                />
                                            </div>
                                            <div>
                                                <p className="text-2xl leading-none font-semibold text-white tabular-nums">
                                                    {totalRequirements}
                                                </p>
                                                <p className="mt-1.5 text-xs text-[#cbe7f0] tabular-nums">
                                                    {assignedRequirements}{' '}
                                                    asignados
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-col justify-between gap-2 rounded-xl border border-white/15 bg-white/[0.08] p-3.5">
                                            <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#cbe7f0]">
                                                <span>Cerrados</span>
                                                <CheckCircle2
                                                    className="size-4 text-[#a7f3d0]"
                                                    aria-hidden="true"
                                                />
                                            </div>
                                            <div>
                                                <p className="text-2xl leading-none font-semibold text-white tabular-nums">
                                                    {closedRequirements}
                                                </p>
                                                <p className="mt-1.5 text-xs text-[#a7f3d0] tabular-nums">
                                                    {closureRate}% ·{' '}
                                                    {
                                                        completedProgressRequirements
                                                    }{' '}
                                                    al 100%
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-col justify-between gap-2 rounded-xl border border-white/15 bg-white/[0.08] p-3.5">
                                            <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#cbe7f0]">
                                                <span>Riesgos activos</span>
                                                <AlertTriangle
                                                    className={cn(
                                                        'size-4',
                                                        criticalOrHighRisks > 0
                                                            ? 'text-[#fde68a]'
                                                            : 'text-[#a7f3d0]',
                                                    )}
                                                    aria-hidden="true"
                                                />
                                            </div>
                                            <div>
                                                <p className="text-2xl leading-none font-semibold text-white tabular-nums">
                                                    {activeRisksCount}
                                                </p>
                                                <p
                                                    className={cn(
                                                        'mt-1.5 text-xs font-medium tabular-nums',
                                                        criticalOrHighRisks > 0
                                                            ? 'text-[#fde68a]'
                                                            : 'text-[#a7f3d0]',
                                                    )}
                                                >
                                                    {criticalOrHighRisks > 0
                                                        ? `${criticalOrHighRisks} críticos/altos`
                                                        : 'Sin críticos ni altos'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <div className="grid gap-6 lg:grid-cols-12">
                            <Card className="flex flex-col rounded-xl border border-border bg-card shadow-none lg:col-span-7">
                                <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border-subtle pb-4">
                                    <div>
                                        <CardTitle className="text-base font-semibold text-ink">
                                            Distribución por estado
                                        </CardTitle>
                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                            Proporción del ciclo de vida y
                                            acceso directo por estado.
                                        </p>
                                    </div>
                                    <Link
                                        href={`/requirements?project_id=${dashboard.project.id}`}
                                        className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:text-primary-hover hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                                    >
                                        <span>Explorar requerimientos</span>
                                        <ChevronRight
                                            className="size-3.5"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </CardHeader>

                                <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-4">
                                    <div className="space-y-4">
                                        {totalRequirements > 0 && (
                                            <div
                                                aria-label="Barra proporcional de estados"
                                                className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-secondary p-0.5"
                                            >
                                                {statusKeys.map((statusKey) => {
                                                    const count =
                                                        dashboard
                                                            .requirements_by_status[
                                                            statusKey
                                                        ] ?? 0;
                                                    if (count <= 0) {
                                                        return null;
                                                    }
                                                    const pct =
                                                        (count /
                                                            totalRequirements) *
                                                        100;
                                                    return (
                                                        <div
                                                            key={statusKey}
                                                            title={`${REQUIREMENT_STATUS_MAP[statusKey].label}: ${count}`}
                                                            className={cn(
                                                                'h-full first:rounded-l-full last:rounded-r-full',
                                                                STACK_BAR_COLORS[
                                                                    statusKey
                                                                ],
                                                            )}
                                                            style={{
                                                                width: `${pct}%`,
                                                            }}
                                                        />
                                                    );
                                                })}
                                            </div>
                                        )}

                                        <div className="space-y-1">
                                            {statusKeys.map((statusKey) => {
                                                const config =
                                                    REQUIREMENT_STATUS_MAP[
                                                        statusKey
                                                    ];
                                                const count =
                                                    dashboard
                                                        .requirements_by_status[
                                                        statusKey
                                                    ] ?? 0;
                                                const pct =
                                                    totalRequirements > 0
                                                        ? Math.round(
                                                              (count /
                                                                  totalRequirements) *
                                                                  100,
                                                          )
                                                        : 0;
                                                const barColor =
                                                    config.variant === 'success'
                                                        ? 'bg-status-success-fg'
                                                        : config.variant ===
                                                            'warning'
                                                          ? 'bg-status-warning-fg'
                                                          : config.variant ===
                                                              'info'
                                                            ? 'bg-brand-secondary'
                                                            : 'bg-muted-foreground/60';

                                                return (
                                                    <Link
                                                        key={statusKey}
                                                        href={`/requirements?project_id=${dashboard.project.id}&status=${statusKey}`}
                                                        className={cn(
                                                            'group block rounded-lg px-2.5 py-2 transition-colors duration-150 ease-out hover:bg-surface-hover/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary',
                                                            count === 0 &&
                                                                'opacity-60 hover:opacity-100',
                                                        )}
                                                    >
                                                        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                                                            <span className="inline-flex items-center gap-2 font-medium text-ink group-hover:text-primary">
                                                                <span
                                                                    aria-hidden="true"
                                                                    className={cn(
                                                                        'size-2 shrink-0 rounded-full',
                                                                        SEMANTIC_DOT_CLASSES[
                                                                            config
                                                                                .variant
                                                                        ],
                                                                    )}
                                                                />
                                                                <span>
                                                                    {
                                                                        config.label
                                                                    }
                                                                </span>
                                                            </span>
                                                            <span className="flex items-center gap-2 text-muted-foreground tabular-nums">
                                                                <strong className="font-semibold text-ink">
                                                                    {count}
                                                                </strong>
                                                                <span className="w-9 text-right">
                                                                    {pct}%
                                                                </span>
                                                            </span>
                                                        </div>
                                                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                                                            <motion.div
                                                                initial={
                                                                    reduceMotion
                                                                        ? false
                                                                        : {
                                                                              width: 0,
                                                                          }
                                                                }
                                                                animate={{
                                                                    width: `${pct}%`,
                                                                }}
                                                                transition={{
                                                                    duration: 0.45,
                                                                    ease: [
                                                                        0.22, 1,
                                                                        0.36, 1,
                                                                    ],
                                                                }}
                                                                className={cn(
                                                                    'h-full rounded-full',
                                                                    barColor,
                                                                )}
                                                            />
                                                        </div>
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <div className="space-y-2 border-t border-border-subtle pt-3.5">
                                        <p className="text-xs font-medium text-muted-foreground">
                                            Distribución por prioridad
                                        </p>
                                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                            {PRIORITY_ORDER.map(
                                                (priorityKey) => {
                                                    const config =
                                                        REQUIREMENT_PRIORITY_MAP[
                                                            priorityKey
                                                        ];
                                                    const count =
                                                        dashboard
                                                            .requirements_by_priority[
                                                            priorityKey
                                                        ] ?? 0;

                                                    return (
                                                        <Link
                                                            key={priorityKey}
                                                            href={`/requirements?project_id=${dashboard.project.id}&priority=${priorityKey}`}
                                                            className="flex items-center justify-between rounded-lg border border-border-subtle bg-surface-soft/75 px-3 py-2 text-xs transition-colors duration-150 hover:border-primary/40 hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                                                        >
                                                            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                                                                <span
                                                                    aria-hidden="true"
                                                                    className={cn(
                                                                        'size-2 shrink-0 rounded-full',
                                                                        SEMANTIC_DOT_CLASSES[
                                                                            config
                                                                                .variant
                                                                        ],
                                                                    )}
                                                                />
                                                                <span>
                                                                    {
                                                                        config.label
                                                                    }
                                                                </span>
                                                            </span>
                                                            <strong className="font-semibold text-ink tabular-nums">
                                                                {count}
                                                            </strong>
                                                        </Link>
                                                    );
                                                },
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="rounded-xl border border-border bg-card shadow-none lg:col-span-5">
                                <CardHeader className="border-b border-border-subtle pb-4">
                                    <CardTitle className="text-base font-semibold text-ink">
                                        Mapa de calor de riesgos activos
                                    </CardTitle>
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        Probabilidad (vertical P5–P1) por
                                        Impacto (horizontal I1–I5)
                                    </p>
                                </CardHeader>
                                <CardContent className="space-y-4 pt-4">
                                    <div className="space-y-2">
                                        <div className="flex items-stretch gap-2.5">
                                            <div className="flex flex-col justify-between py-2 text-[11px] font-medium text-muted-foreground tabular-nums">
                                                {[5, 4, 3, 2, 1].map((prob) => (
                                                    <span
                                                        key={prob}
                                                        className="flex h-10 items-center justify-end pr-0.5"
                                                        aria-hidden="true"
                                                    >
                                                        P{prob}
                                                    </span>
                                                ))}
                                            </div>
                                            <div
                                                className="grid flex-1 grid-cols-5 gap-1.5"
                                                role="grid"
                                                aria-label="Matriz interactiva de riesgos activos 5 por 5"
                                            >
                                                {[5, 4, 3, 2, 1].map((prob) =>
                                                    [1, 2, 3, 4, 5].map(
                                                        (imp) => {
                                                            const key = `${prob}x${imp}`;
                                                            const count =
                                                                dashboard.risks
                                                                    .active_heatmap[
                                                                    key
                                                                ] ?? 0;
                                                            const score =
                                                                prob * imp;
                                                            const isSelected =
                                                                activeCell?.prob ===
                                                                    prob &&
                                                                activeCell?.imp ===
                                                                    imp;

                                                            const occupiedTone =
                                                                score >= 17
                                                                    ? 'bg-[#b42335] text-white border-[#8f1b2a]'
                                                                    : score >=
                                                                        10
                                                                      ? 'bg-[#b45309] text-white border-[#92400e]'
                                                                      : score >=
                                                                          5
                                                                        ? 'bg-[#0d7490] text-white border-[#074559]'
                                                                        : 'bg-[#074559] text-white border-[#053647]';

                                                            const emptyTone =
                                                                score >= 17
                                                                    ? 'bg-status-error-bg/70 text-status-error-fg/75 border-status-error-border/70'
                                                                    : score >=
                                                                        10
                                                                      ? 'bg-status-warning-bg/70 text-status-warning-fg/75 border-status-warning-border/70'
                                                                      : score >=
                                                                          5
                                                                        ? 'bg-status-info-bg/70 text-status-info-fg/75 border-status-info-border/70'
                                                                        : 'bg-surface-soft text-muted-foreground border-border-subtle';

                                                            return (
                                                                <button
                                                                    key={key}
                                                                    type="button"
                                                                    role="gridcell"
                                                                    aria-pressed={
                                                                        isSelected
                                                                    }
                                                                    aria-label={`Probabilidad ${prob}, Impacto ${imp}, severidad ${score}: ${count} riesgos activos`}
                                                                    title={`Probabilidad ${prob} × Impacto ${imp} = ${score} (${count} activos)`}
                                                                    onClick={() =>
                                                                        setActiveCell(
                                                                            isSelected
                                                                                ? null
                                                                                : {
                                                                                      prob,
                                                                                      imp,
                                                                                      count,
                                                                                      score,
                                                                                  },
                                                                        )
                                                                    }
                                                                    onFocus={() =>
                                                                        setActiveCell(
                                                                            {
                                                                                prob,
                                                                                imp,
                                                                                count,
                                                                                score,
                                                                            },
                                                                        )
                                                                    }
                                                                    className={cn(
                                                                        'flex h-10 cursor-pointer items-center justify-center rounded-lg border text-xs tabular-nums transition-[transform,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary active:scale-[0.96]',
                                                                        count >
                                                                            0
                                                                            ? `${occupiedTone} font-bold shadow-xs`
                                                                            : `${emptyTone} font-normal hover:opacity-95`,
                                                                        isSelected &&
                                                                            'ring-2 ring-primary ring-offset-2 ring-offset-card',
                                                                    )}
                                                                >
                                                                    {count > 0
                                                                        ? count
                                                                        : '·'}
                                                                </button>
                                                            );
                                                        },
                                                    ),
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2.5">
                                            <span
                                                className="w-4 shrink-0"
                                                aria-hidden="true"
                                            />
                                            <div className="grid flex-1 grid-cols-5 gap-1.5 text-center text-[11px] font-medium text-muted-foreground tabular-nums">
                                                {[1, 2, 3, 4, 5].map((imp) => (
                                                    <span
                                                        key={imp}
                                                        aria-hidden="true"
                                                    >
                                                        I{imp}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <div
                                        aria-live="polite"
                                        className="rounded-lg border border-border-subtle bg-surface-soft px-3 py-2 text-xs text-foreground tabular-nums"
                                    >
                                        {activeCell ? (
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <span>
                                                    <strong className="text-ink">
                                                        Probabilidad P
                                                        {activeCell.prob} ×
                                                        Impacto I
                                                        {activeCell.imp}
                                                    </strong>{' '}
                                                    · Severidad{' '}
                                                    {activeCell.score}
                                                </span>
                                                <strong className="text-primary">
                                                    {activeCell.count}{' '}
                                                    {activeCell.count === 1
                                                        ? 'riesgo activo'
                                                        : 'riesgos activos'}
                                                </strong>
                                            </div>
                                        ) : (
                                            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-muted-foreground">
                                                <span>
                                                    Abiertos:{' '}
                                                    <strong className="text-ink">
                                                        {dashboard.risks
                                                            .by_status.open ??
                                                            0}
                                                    </strong>
                                                </span>
                                                <span>
                                                    Seguimiento:{' '}
                                                    <strong className="text-ink">
                                                        {dashboard.risks
                                                            .by_status
                                                            .monitoring ?? 0}
                                                    </strong>
                                                </span>
                                                <span>
                                                    Mitigados:{' '}
                                                    <strong className="text-ink">
                                                        {dashboard.risks
                                                            .by_status
                                                            .mitigated ?? 0}
                                                    </strong>
                                                </span>
                                                <span>
                                                    Aceptados:{' '}
                                                    <strong className="text-ink">
                                                        {dashboard.risks
                                                            .by_status
                                                            .accepted ?? 0}
                                                    </strong>
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 border-t border-border-subtle pt-3 text-xs">
                                        <div className="flex items-center justify-between rounded-md bg-status-error-bg px-2.5 py-1.5 text-status-error-fg">
                                            <span>Críticos (17–25)</span>
                                            <strong className="font-semibold tabular-nums">
                                                {
                                                    dashboard.risks.by_severity
                                                        .critical
                                                }
                                            </strong>
                                        </div>
                                        <div className="flex items-center justify-between rounded-md bg-status-warning-bg px-2.5 py-1.5 text-status-warning-fg">
                                            <span>Altos (10–16)</span>
                                            <strong className="font-semibold tabular-nums">
                                                {
                                                    dashboard.risks.by_severity
                                                        .high
                                                }
                                            </strong>
                                        </div>
                                        <div className="flex items-center justify-between rounded-md bg-status-info-bg px-2.5 py-1.5 text-status-info-fg">
                                            <span>Moderados (5–9)</span>
                                            <strong className="font-semibold tabular-nums">
                                                {
                                                    dashboard.risks.by_severity
                                                        .moderate
                                                }
                                            </strong>
                                        </div>
                                        <div className="flex items-center justify-between rounded-md bg-surface-soft px-2.5 py-1.5 text-muted-foreground">
                                            <span>Bajos (1–4)</span>
                                            <strong className="font-semibold text-ink tabular-nums">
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

                        <Card className="rounded-xl border border-border bg-card shadow-none">
                            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
                                <div>
                                    <CardTitle className="text-base font-semibold text-ink">
                                        Actividad reciente del proyecto
                                    </CardTitle>
                                    <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                                        Última consulta:{' '}
                                        {formatDateTimeLima(
                                            dashboard.generated_at,
                                        )}
                                    </p>
                                </div>
                                <Link
                                    href={`/reports/traceability?project_id=${dashboard.project.id}`}
                                    className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:text-primary-hover hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                                >
                                    <span>Abrir reporte de trazabilidad</span>
                                    <ChevronRight
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </CardHeader>
                            <CardContent className="p-5">
                                {dashboard.recent_updates.length === 0 ? (
                                    <p className="py-6 text-center text-sm text-muted-foreground">
                                        Aún no se registran avances en este
                                        proyecto.
                                    </p>
                                ) : (
                                    <div className="relative space-y-3 before:absolute before:top-4 before:bottom-4 before:left-3 before:w-px before:bg-border">
                                        {dashboard.recent_updates.map(
                                            (update) => {
                                                const diff =
                                                    update.new_progress -
                                                    update.previous_progress;
                                                const isCompleted =
                                                    update.new_progress ===
                                                        100 ||
                                                    update.new_status ===
                                                        'closed';
                                                const dotTone = isCompleted
                                                    ? 'bg-status-success-fg'
                                                    : diff > 0
                                                      ? 'bg-brand-secondary'
                                                      : 'bg-muted-foreground';

                                                return (
                                                    <div
                                                        key={update.id}
                                                        className="relative pl-9"
                                                    >
                                                        <span
                                                            aria-hidden="true"
                                                            className={cn(
                                                                'absolute top-4 left-1.5 size-3 rounded-full border-2 border-card',
                                                                dotTone,
                                                            )}
                                                        />
                                                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface-soft/55 px-4 py-3 transition-colors duration-150 hover:border-primary/30 hover:bg-surface-hover/50">
                                                            <div className="flex min-w-0 flex-1 items-center gap-3">
                                                                <span
                                                                    aria-hidden="true"
                                                                    className="flex size-8 shrink-0 items-center justify-center rounded-full border border-status-info-border bg-accent text-xs font-semibold text-primary"
                                                                >
                                                                    {getInitials(
                                                                        update
                                                                            .user
                                                                            ?.name,
                                                                    )}
                                                                </span>
                                                                <div className="min-w-0 flex-1 space-y-0.5">
                                                                    <div className="flex flex-wrap items-center gap-2">
                                                                        {update.requirement && (
                                                                            <Link
                                                                                href={`/requirements/${update.requirement.id}`}
                                                                                className="rounded-md border border-status-info-border bg-status-info-bg px-1.5 py-0.5 font-mono text-xs font-semibold text-primary hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                                                                            >
                                                                                {
                                                                                    update
                                                                                        .requirement
                                                                                        .code
                                                                                }
                                                                            </Link>
                                                                        )}
                                                                        <span className="truncate text-sm font-medium text-ink">
                                                                            {
                                                                                update.title
                                                                            }
                                                                        </span>
                                                                    </div>
                                                                    <p className="text-xs text-muted-foreground tabular-nums">
                                                                        {update
                                                                            .user
                                                                            ?.name ??
                                                                            'Sistema'}{' '}
                                                                        ·{' '}
                                                                        {formatDateTimeLima(
                                                                            update.created_at,
                                                                        )}
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            <div className="flex flex-wrap items-center gap-2">
                                                                {diff !== 0 && (
                                                                    <span
                                                                        className={cn(
                                                                            'rounded-md border px-2 py-0.5 text-xs font-semibold tabular-nums',
                                                                            diff >
                                                                                0
                                                                                ? 'border-status-success-border bg-status-success-bg text-status-success-fg'
                                                                                : 'border-status-warning-border bg-status-warning-bg text-status-warning-fg',
                                                                        )}
                                                                    >
                                                                        {diff >
                                                                        0
                                                                            ? `+${diff}%`
                                                                            : `${diff}%`}
                                                                    </span>
                                                                )}
                                                                <span className="inline-flex items-center gap-1 rounded-md border border-status-info-border bg-status-info-bg px-2 py-0.5 text-xs font-semibold text-primary tabular-nums">
                                                                    <span>
                                                                        {
                                                                            update.previous_progress
                                                                        }
                                                                        %
                                                                    </span>
                                                                    <ArrowRight
                                                                        className="size-3"
                                                                        aria-hidden="true"
                                                                    />
                                                                    <span>
                                                                        {
                                                                            update.new_progress
                                                                        }
                                                                        %
                                                                    </span>
                                                                </span>
                                                                <RequirementStatusBadge
                                                                    status={
                                                                        update.new_status
                                                                    }
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            },
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: '/dashboard' }],
};
