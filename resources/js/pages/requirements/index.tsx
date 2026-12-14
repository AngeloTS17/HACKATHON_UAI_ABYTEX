import { Head, Link, router } from '@inertiajs/react';
import {
    CheckCircle2,
    ClipboardList,
    Clock,
    Plus,
    RotateCcw,
    Search,
    TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { ModuleHero } from '@/components/shared/module-hero';
import { ProgressDisplay } from '@/components/shared/progress-display';
import {
    RequirementPriorityBadge,
    RequirementStatusBadge,
} from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
    formatDateLima,
} from '@/lib/domain';
import type {
    Paginated,
    ProjectItem,
    RequirementItem,
    RequirementPriority,
    RequirementStatus,
} from '@/types/domain';

type RequirementsIndexProps = {
    requirements: Paginated<RequirementItem>;
    projects: Pick<ProjectItem, 'id' | 'code' | 'name'>[];
    filters: {
        project_id: string;
        status: string;
        priority: string;
        search: string;
    };
    canCreate: boolean;
};

export default function RequirementsIndex({
    requirements,
    projects,
    filters,
    canCreate,
}: RequirementsIndexProps) {
    const [search, setSearch] = useState(filters.search);
    const [projectId, setProjectId] = useState(filters.project_id || 'all');
    const [status, setStatus] = useState(filters.status || 'all');
    const [priority, setPriority] = useState(filters.priority || 'all');

    const applyFilters = (overrides?: Partial<typeof filters>) => {
        const next = {
            search: overrides?.search ?? search,
            project_id: overrides?.project_id ?? projectId,
            status: overrides?.status ?? status,
            priority: overrides?.priority ?? priority,
        };

        router.get(
            '/requirements',
            {
                search: next.search || undefined,
                project_id:
                    next.project_id && next.project_id !== 'all'
                        ? next.project_id
                        : undefined,
                status:
                    next.status && next.status !== 'all'
                        ? next.status
                        : undefined,
                priority:
                    next.priority && next.priority !== 'all'
                        ? next.priority
                        : undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const resetFilters = () => {
        setSearch('');
        setProjectId('all');
        setStatus('all');
        setPriority('all');
        router.get('/requirements', {}, { replace: true });
    };

    const hasActiveFilters = Boolean(
        filters.search ||
        filters.project_id ||
        filters.status ||
        filters.priority,
    );

    const visibleItems = requirements.data;
    const inProgressCount = visibleItems.filter((r) =>
        ['analysis', 'in_progress', 'in_review', 'validation'].includes(
            r.status,
        ),
    ).length;
    const closedCount = visibleItems.filter(
        (r) => r.status === 'closed',
    ).length;
    const avgVisibleProgress =
        visibleItems.length > 0
            ? Math.round(
                  visibleItems.reduce((acc, r) => acc + r.progress, 0) /
                      visibleItems.length,
              )
            : 0;

    return (
        <>
            <Head title="Requerimientos" />
            <div className="space-y-6">
                <ModuleHero
                    title="Requerimientos"
                    description="Seguimiento del ciclo de vida, avance funcional, evidencias multimedia y riesgos por requerimiento."
                    actions={
                        canCreate ? (
                            <Button
                                asChild
                                size="sm"
                                className="bg-white font-semibold text-[#074559] hover:bg-[#eaf2f5] focus-visible:outline-white"
                            >
                                <Link
                                    href={
                                        projectId !== 'all'
                                            ? `/requirements/create?project_id=${projectId}`
                                            : '/requirements/create'
                                    }
                                >
                                    <Plus
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    <span>Nuevo requerimiento</span>
                                </Link>
                            </Button>
                        ) : undefined
                    }
                    stats={[
                        {
                            label: 'En listado',
                            value: requirements.total,
                            subtext: `Página ${requirements.current_page} de ${requirements.last_page}`,
                            icon: ClipboardList,
                        },
                        {
                            label: 'En curso / revisión',
                            value: inProgressCount,
                            subtext: `${closedCount} cerrados en página`,
                            icon: Clock,
                            tone: 'warning',
                        },
                        {
                            label: 'Avance promedio',
                            value: `${avgVisibleProgress}%`,
                            subtext: 'De la vista actual',
                            icon:
                                avgVisibleProgress === 100
                                    ? CheckCircle2
                                    : TrendingUp,
                            tone:
                                avgVisibleProgress === 100
                                    ? 'success'
                                    : 'default',
                        },
                    ]}
                />

                <Card className="gap-0 overflow-hidden rounded-xl border border-border bg-card py-0 shadow-none">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyFilters();
                        }}
                        className="grid grid-cols-1 gap-3 border-b border-border-subtle bg-surface-soft/75 p-4 sm:grid-cols-2 lg:grid-cols-12"
                    >
                        <div className="relative min-w-0 sm:col-span-2 lg:col-span-3">
                            <label htmlFor="req-search" className="sr-only">
                                Buscar requerimiento por código o título
                            </label>
                            <Search
                                className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
                                aria-hidden="true"
                            />
                            <Input
                                id="req-search"
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Buscar por código o título..."
                                className="h-9 pl-9"
                            />
                        </div>

                        <div className="min-w-0 lg:col-span-3">
                            <Select
                                value={projectId}
                                onValueChange={(val) => {
                                    setProjectId(val);
                                    applyFilters({ project_id: val });
                                }}
                            >
                                <SelectTrigger
                                    aria-label="Filtrar por proyecto"
                                    className="h-9 w-full bg-card"
                                >
                                    <SelectValue placeholder="Proyecto" />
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

                        <div className="min-w-0 lg:col-span-2">
                            <Select
                                value={status}
                                onValueChange={(val) => {
                                    setStatus(val);
                                    applyFilters({ status: val });
                                }}
                            >
                                <SelectTrigger
                                    aria-label="Filtrar por estado"
                                    className="h-9 w-full bg-card"
                                >
                                    <SelectValue placeholder="Estado" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Estado: Todos
                                    </SelectItem>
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

                        <div className="min-w-0 lg:col-span-2">
                            <Select
                                value={priority}
                                onValueChange={(val) => {
                                    setPriority(val);
                                    applyFilters({ priority: val });
                                }}
                            >
                                <SelectTrigger
                                    aria-label="Filtrar por prioridad"
                                    className="h-9 w-full bg-card"
                                >
                                    <SelectValue placeholder="Prioridad" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Prioridad: Todas
                                    </SelectItem>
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

                        <div className="flex min-w-0 items-center gap-2 sm:col-span-2 lg:col-span-2">
                            <Button
                                type="submit"
                                variant="secondary"
                                size="sm"
                                className="h-9 flex-1 border border-primary/25 bg-accent text-primary hover:bg-primary hover:text-primary-foreground"
                            >
                                Buscar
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

                    {requirements.data.length === 0 ? (
                        <div className="p-6">
                            <EmptyState
                                icon={ClipboardList}
                                title={
                                    hasActiveFilters
                                        ? 'No se encontraron resultados'
                                        : 'No hay requerimientos registrados'
                                }
                                description={
                                    hasActiveFilters
                                        ? 'Intenta ajustar o limpiar los filtros aplicados.'
                                        : 'Crea el primer requerimiento para comenzar a registrar avances y evidencias.'
                                }
                                action={
                                    hasActiveFilters ? (
                                        <Button
                                            variant="outline"
                                            onClick={resetFilters}
                                        >
                                            Limpiar filtros
                                        </Button>
                                    ) : canCreate ? (
                                        <Button asChild>
                                            <Link href="/requirements/create">
                                                Nuevo requerimiento
                                            </Link>
                                        </Button>
                                    ) : undefined
                                }
                            />
                        </div>
                    ) : (
                        <CardContent className="p-0">
                            <div
                                role="region"
                                aria-label="Listado de requerimientos"
                                tabIndex={0}
                                className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary"
                            >
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-border bg-surface-soft/50 text-xs font-medium text-muted-foreground">
                                            <th className="px-4 py-3">
                                                Código y título
                                            </th>
                                            <th className="px-4 py-3">
                                                Proyecto
                                            </th>
                                            <th className="px-4 py-3">
                                                Responsable
                                            </th>
                                            <th className="px-4 py-3">
                                                Prioridad
                                            </th>
                                            <th className="px-4 py-3">
                                                Estado
                                            </th>
                                            <th className="px-4 py-3">
                                                Avance
                                            </th>
                                            <th className="px-4 py-3 text-right">
                                                Vence
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border-subtle">
                                        {requirements.data.map((req) => (
                                            <tr
                                                key={req.id}
                                                className="transition-colors duration-150 hover:bg-surface-hover/55"
                                            >
                                                <td className="px-4 py-3.5">
                                                    <Link
                                                        href={`/requirements/${req.id}`}
                                                        className="group block space-y-0.5 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                                                    >
                                                        <span className="inline-block font-mono text-xs font-semibold text-primary">
                                                            {req.code}
                                                        </span>
                                                        <span className="block font-medium text-ink group-hover:text-primary group-hover:underline">
                                                            {req.title}
                                                        </span>
                                                    </Link>
                                                </td>
                                                <td className="px-4 py-3.5 font-mono text-xs whitespace-nowrap text-muted-foreground">
                                                    {req.project?.code ?? '—'}
                                                </td>
                                                <td className="px-4 py-3.5 text-xs whitespace-nowrap text-foreground">
                                                    {req.assignee?.name ??
                                                        'Sin asignar'}
                                                </td>
                                                <td className="px-4 py-3.5 whitespace-nowrap">
                                                    <RequirementPriorityBadge
                                                        priority={req.priority}
                                                    />
                                                </td>
                                                <td className="px-4 py-3.5 whitespace-nowrap">
                                                    <RequirementStatusBadge
                                                        status={req.status}
                                                    />
                                                </td>
                                                <td className="w-40 px-4 py-3.5">
                                                    <ProgressDisplay
                                                        value={req.progress}
                                                        label={`Avance de ${req.code}`}
                                                        className="[&>div:first-child>span:first-child]:sr-only"
                                                    />
                                                </td>
                                                <td className="px-4 py-3.5 text-right text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                                                    {formatDateLima(
                                                        req.due_date,
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle bg-surface-soft/45 px-4 py-3 text-xs text-muted-foreground">
                                <span role="status" className="tabular-nums">
                                    Mostrando {requirements.from ?? 0}–
                                    {requirements.to ?? 0} de{' '}
                                    {requirements.total} requerimientos
                                </span>
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        disabled={
                                            requirements.current_page <= 1
                                        }
                                        onClick={() =>
                                            router.get('/requirements', {
                                                ...filters,
                                                page:
                                                    requirements.current_page -
                                                    1,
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
                                            requirements.current_page >=
                                            requirements.last_page
                                        }
                                        onClick={() =>
                                            router.get('/requirements', {
                                                ...filters,
                                                page:
                                                    requirements.current_page +
                                                    1,
                                            })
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

RequirementsIndex.layout = {
    breadcrumbs: [{ title: 'Requerimientos', href: '/requirements' }],
};
