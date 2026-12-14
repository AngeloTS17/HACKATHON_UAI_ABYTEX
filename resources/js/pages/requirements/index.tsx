import { Head, Link, router } from '@inertiajs/react';
import { ClipboardList, Plus, RotateCcw, Search } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';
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

    return (
        <>
            <Head title="Requerimientos" />
            <div className="space-y-6">
                <PageHeader
                    title="Requerimientos"
                    description="Seguimiento del ciclo de vida, avance funcional, evidencias y riesgos de los requerimientos."
                    actions={
                        canCreate ? (
                            <Button asChild>
                                <Link
                                    href={
                                        projectId !== 'all'
                                            ? `/requirements/create?project_id=${projectId}`
                                            : '/requirements/create'
                                    }
                                >
                                    <Plus className="mr-1.5 size-4" />
                                    Nuevo requerimiento
                                </Link>
                            </Button>
                        ) : undefined
                    }
                />

                <Card className="rounded-xl border shadow-xs">
                    <CardContent className="flex flex-wrap items-center gap-3 p-4">
                        <div className="relative min-w-56 flex-1">
                            <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        applyFilters();
                                    }
                                }}
                                placeholder="Buscar por código o título..."
                                className="h-9 pl-9"
                            />
                        </div>

                        <Select
                            value={projectId}
                            onValueChange={(val) => {
                                setProjectId(val);
                                applyFilters({ project_id: val });
                            }}
                        >
                            <SelectTrigger className="h-9 w-48">
                                <SelectValue placeholder="Proyecto" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    Todos los proyectos
                                </SelectItem>
                                {projects.map((p) => (
                                    <SelectItem key={p.id} value={String(p.id)}>
                                        {p.code} — {p.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select
                            value={status}
                            onValueChange={(val) => {
                                setStatus(val);
                                applyFilters({ status: val });
                            }}
                        >
                            <SelectTrigger className="h-9 w-44">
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

                        <Select
                            value={priority}
                            onValueChange={(val) => {
                                setPriority(val);
                                applyFilters({ priority: val });
                            }}
                        >
                            <SelectTrigger className="h-9 w-40">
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
                                        {REQUIREMENT_PRIORITY_MAP[key].label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {hasActiveFilters && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={resetFilters}
                            >
                                <RotateCcw className="mr-1.5 size-3.5" />
                                Limpiar
                            </Button>
                        )}
                    </CardContent>
                </Card>

                {requirements.data.length === 0 ? (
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
                                <Button variant="outline" onClick={resetFilters}>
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
                ) : (
                    <Card className="rounded-xl border shadow-xs">
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-border bg-secondary/60 text-xs font-medium text-muted-foreground">
                                            <th className="px-4 py-3">
                                                Código / Título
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
                                    <tbody className="divide-y divide-border/60">
                                        {requirements.data.map((req) => (
                                            <tr
                                                key={req.id}
                                                className="transition-colors hover:bg-accent/40"
                                            >
                                                <td className="px-4 py-3">
                                                    <Link
                                                        href={`/requirements/${req.id}`}
                                                        className="block space-y-0.5"
                                                    >
                                                        <span className="text-xs font-semibold text-primary">
                                                            {req.code}
                                                        </span>
                                                        <span className="block font-medium text-foreground hover:text-primary">
                                                            {req.title}
                                                        </span>
                                                    </Link>
                                                </td>
                                                <td className="px-4 py-3 text-xs text-muted-foreground">
                                                    {req.project?.code ?? '—'}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-foreground">
                                                    {req.assignee?.name ??
                                                        'Sin asignar'}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <RequirementPriorityBadge
                                                        priority={req.priority}
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <RequirementStatusBadge
                                                        status={req.status}
                                                    />
                                                </td>
                                                <td className="w-36 px-4 py-3">
                                                    <ProgressDisplay
                                                        value={req.progress}
                                                    />
                                                </td>
                                                <td className="px-4 py-3 text-right text-xs text-muted-foreground tabular-nums">
                                                    {formatDateLima(
                                                        req.due_date,
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="flex items-center justify-between border-t border-border/60 px-4 py-3 text-xs text-muted-foreground">
                                <span>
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
                    </Card>
                )}
            </div>
        </>
    );
}

RequirementsIndex.layout = {
    breadcrumbs: [{ title: 'Requerimientos', href: '/requirements' }],
};
