import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowRight,
    ClipboardList,
    FolderKanban,
    Pencil,
    Plus,
    Search,
    UserPlus,
    Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import {
    FieldError,
    FormErrorSummary,
} from '@/components/shared/form-feedback';
import { ModuleHero } from '@/components/shared/module-hero';
import { ProgressDisplay } from '@/components/shared/progress-display';
import {
    ProjectStatusBadge,
    SemanticBadge,
} from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { formatDateLima } from '@/lib/domain';
import { cn } from '@/lib/utils';
import type { Paginated, ProjectItem, UserBrief } from '@/types/domain';

type ProjectsIndexProps = {
    projects: Paginated<ProjectItem>;
    filters: {
        search: string;
        status: string;
    };
    canCreate: boolean;
    eligibleUsers: UserBrief[];
};

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/);
    if (parts.length <= 1) {
        return name.slice(0, 2).toUpperCase();
    }
    return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export default function ProjectsIndex({
    projects,
    filters,
    canCreate,
    eligibleUsers,
}: ProjectsIndexProps) {
    const [search, setSearch] = useState(filters.search);
    const [status, setStatus] = useState(filters.status || 'all');
    const [selectedId, setSelectedId] = useState<number | null>(
        projects.data[0]?.id ?? null,
    );
    const [activeTab, setActiveTab] = useState<'summary' | 'members'>(
        'summary',
    );
    const [memberDialogOpen, setMemberDialogOpen] = useState(false);

    const memberForm = useForm({
        user_id: '',
    });

    const selectedProject = useMemo(
        () =>
            projects.data.find((p) => p.id === selectedId) ??
            projects.data[0] ??
            null,
        [projects.data, selectedId],
    );

    const candidatesForSelected = useMemo(() => {
        if (!selectedProject) {
            return [];
        }
        return eligibleUsers.filter(
            (u) =>
                u.organization_id === selectedProject.provider_id ||
                u.organization_id === selectedProject.client_id,
        );
    }, [eligibleUsers, selectedProject]);

    const applyFilters = (nextSearch: string, nextStatus: string) => {
        router.get(
            '/projects',
            {
                search: nextSearch || undefined,
                status: nextStatus !== 'all' ? nextStatus : undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleAddMember = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProject) {
            return;
        }
        if (!memberForm.data.user_id) {
            memberForm.setError(
                'user_id',
                'Selecciona un usuario autorizado para agregarlo al proyecto.',
            );
            return;
        }
        memberForm.post(`/projects/${selectedProject.id}/members`, {
            preserveScroll: true,
            onSuccess: () => {
                memberForm.reset();
                memberForm.clearErrors();
                setMemberDialogOpen(false);
            },
        });
    };

    const toggleMemberStatus = (memberId: number, currentActive: boolean) => {
        if (!selectedProject) {
            return;
        }
        router.patch(
            `/projects/${selectedProject.id}/members/${memberId}`,
            { is_active: !currentActive },
            { preserveScroll: true },
        );
    };

    const totalRequirements = projects.data.reduce(
        (acc, p) => acc + (p.requirements_count ?? 0),
        0,
    );
    const totalMembers = projects.data.reduce(
        (acc, p) => acc + (p.active_members_count ?? 0),
        0,
    );
    const activeProjectsCount = projects.data.filter(
        (p) => p.status === 'active',
    ).length;

    return (
        <>
            <Head title="Proyectos" />
            <div className="space-y-6">
                <ModuleHero
                    title="Proyectos"
                    description="Gestiona los proyectos autorizados, sus organizaciones participantes, integrantes y el avance acumulado."
                    actions={
                        canCreate ? (
                            <Button
                                asChild
                                size="sm"
                                className="bg-white font-semibold text-[#074559] hover:bg-[#eaf2f5] focus-visible:outline-white"
                            >
                                <Link href="/projects/create">
                                    <Plus
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    <span>Nuevo proyecto</span>
                                </Link>
                            </Button>
                        ) : undefined
                    }
                    stats={[
                        {
                            label: 'Proyectos activos',
                            value: activeProjectsCount,
                            subtext: `${projects.total} en catálogo`,
                            icon: FolderKanban,
                        },
                        {
                            label: 'Requerimientos',
                            value: totalRequirements,
                            subtext: 'En proyectos visibles',
                            icon: ClipboardList,
                        },
                        {
                            label: 'Integrantes activos',
                            value: totalMembers,
                            subtext: 'Equipo asignado',
                            icon: Users,
                            tone: 'success',
                        },
                    ]}
                />

                {projects.data.length === 0 ? (
                    <EmptyState
                        icon={FolderKanban}
                        title="No se encontraron proyectos"
                        description="No hay proyectos que coincidan con tus permisos o filtros actuales."
                        action={
                            filters.search || filters.status ? (
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setSearch('');
                                        setStatus('all');
                                        applyFilters('', 'all');
                                    }}
                                >
                                    Limpiar filtros
                                </Button>
                            ) : canCreate ? (
                                <Button asChild>
                                    <Link href="/projects/create">
                                        Crear primer proyecto
                                    </Link>
                                </Button>
                            ) : undefined
                        }
                    />
                ) : (
                    <div className="grid gap-6 lg:grid-cols-12">
                        <Card className="gap-0 overflow-hidden rounded-xl border border-border bg-card py-0 shadow-none lg:col-span-6">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    applyFilters(search, status);
                                }}
                                className="grid grid-cols-1 gap-3 border-b border-border-subtle bg-surface-soft/75 p-4 sm:grid-cols-12"
                            >
                                <div className="relative min-w-0 sm:col-span-7">
                                    <label
                                        htmlFor="project-search"
                                        className="sr-only"
                                    >
                                        Buscar proyecto por código o nombre
                                    </label>
                                    <Search
                                        className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
                                        aria-hidden="true"
                                    />
                                    <Input
                                        id="project-search"
                                        type="search"
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        placeholder="Buscar proyecto..."
                                        className="h-9 pl-9"
                                    />
                                </div>
                                <div className="min-w-0 sm:col-span-5">
                                    <Select
                                        value={status}
                                        onValueChange={(val) => {
                                            setStatus(val);
                                            applyFilters(search, val);
                                        }}
                                    >
                                        <SelectTrigger
                                            aria-label="Filtrar por estado de proyecto"
                                            className="h-9 w-full bg-card"
                                        >
                                            <SelectValue placeholder="Estado" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                Estado: Todos
                                            </SelectItem>
                                            <SelectItem value="active">
                                                Activo
                                            </SelectItem>
                                            <SelectItem value="paused">
                                                Pausado
                                            </SelectItem>
                                            <SelectItem value="completed">
                                                Completado
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </form>

                            <CardContent className="p-0">
                                <div
                                    role="region"
                                    aria-label="Listado de proyectos"
                                    tabIndex={0}
                                    className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary"
                                >
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-border bg-surface-soft/50 text-xs font-medium text-muted-foreground">
                                                <th className="px-4 py-3">
                                                    Proyecto
                                                </th>
                                                <th className="px-4 py-3">
                                                    Cliente
                                                </th>
                                                <th className="px-4 py-3">
                                                    Progreso
                                                </th>
                                                <th className="px-4 py-3">
                                                    Estado
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border-subtle">
                                            {projects.data.map((project) => {
                                                const isSelected =
                                                    selectedProject?.id ===
                                                    project.id;
                                                return (
                                                    <tr
                                                        key={project.id}
                                                        onClick={() =>
                                                            setSelectedId(
                                                                project.id,
                                                            )
                                                        }
                                                        className={cn(
                                                            'cursor-pointer transition-colors duration-150',
                                                            isSelected
                                                                ? 'bg-accent/75 shadow-[inset_3px_0_0_var(--primary)]'
                                                                : 'hover:bg-surface-hover/55',
                                                        )}
                                                    >
                                                        <td className="px-4 py-3.5">
                                                            <div className="font-mono text-xs font-semibold text-primary">
                                                                {project.code}
                                                            </div>
                                                            <div className="font-medium text-ink">
                                                                {project.name}
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3.5 text-xs text-foreground">
                                                            {project.client
                                                                ?.name ?? '—'}
                                                        </td>
                                                        <td className="w-36 px-4 py-3.5">
                                                            <ProgressDisplay
                                                                value={
                                                                    project.average_progress ??
                                                                    0
                                                                }
                                                                label={`Progreso de ${project.code}`}
                                                                className="[&>div:first-child>span:first-child]:sr-only"
                                                            />
                                                        </td>
                                                        <td className="px-4 py-3.5 whitespace-nowrap">
                                                            <ProjectStatusBadge
                                                                status={
                                                                    project.status
                                                                }
                                                            />
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="border-t border-border-subtle bg-surface-soft/45 px-4 py-3 text-xs text-muted-foreground tabular-nums">
                                    <span role="status">
                                        Mostrando {projects.from ?? 0}–
                                        {projects.to ?? 0} de {projects.total}{' '}
                                        proyectos
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        {selectedProject && (
                            <Card className="gap-0 overflow-hidden rounded-xl border border-border bg-card py-0 shadow-none lg:sticky lg:top-20 lg:col-span-6 lg:self-start">
                                <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 border-b border-border-subtle bg-surface-soft/55 px-5 py-4">
                                    <div className="min-w-0 space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <CardTitle className="font-mono text-base font-semibold text-primary">
                                                {selectedProject.code}
                                            </CardTitle>
                                            <ProjectStatusBadge
                                                status={selectedProject.status}
                                            />
                                        </div>
                                        <p className="text-base font-semibold text-ink">
                                            {selectedProject.name}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {canCreate && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                asChild
                                            >
                                                <Link
                                                    href={`/projects/${selectedProject.id}/edit`}
                                                >
                                                    <Pencil
                                                        className="size-3.5"
                                                        aria-hidden="true"
                                                    />
                                                    <span>Editar</span>
                                                </Link>
                                            </Button>
                                        )}
                                        <Button size="sm" asChild>
                                            <Link
                                                href={`/requirements?project_id=${selectedProject.id}`}
                                            >
                                                <span>Ver requerimientos</span>
                                                <ArrowRight
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                            </Link>
                                        </Button>
                                    </div>
                                </CardHeader>

                                <CardContent className="space-y-5 p-5">
                                    <div
                                        role="tablist"
                                        aria-label="Secciones del proyecto"
                                        className="flex gap-1 border-b border-border-subtle text-sm"
                                    >
                                        {(
                                            [
                                                ['summary', 'Resumen'],
                                                [
                                                    'members',
                                                    `Integrantes (${selectedProject.project_members?.length ?? 0})`,
                                                ],
                                            ] as const
                                        ).map(([key, label]) => {
                                            const active = activeTab === key;
                                            return (
                                                <button
                                                    key={key}
                                                    type="button"
                                                    role="tab"
                                                    aria-selected={active}
                                                    onClick={() =>
                                                        setActiveTab(key)
                                                    }
                                                    className={cn(
                                                        'relative px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary',
                                                        active
                                                            ? 'text-primary'
                                                            : 'text-muted-foreground hover:text-ink',
                                                    )}
                                                >
                                                    <span>{label}</span>
                                                    {active && (
                                                        <motion.span
                                                            layoutId="project-detail-tab"
                                                            transition={{
                                                                type: 'spring',
                                                                duration: 0.3,
                                                                bounce: 0,
                                                            }}
                                                            aria-hidden="true"
                                                            className="absolute right-0 bottom-0 left-0 h-0.5 bg-primary"
                                                        />
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {activeTab === 'summary' ? (
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <dl className="space-y-2.5 text-xs">
                                                <div className="flex justify-between gap-2">
                                                    <dt className="text-muted-foreground">
                                                        Cliente
                                                    </dt>
                                                    <dd className="text-right font-medium text-ink">
                                                        {selectedProject.client
                                                            ?.name ?? '—'}
                                                    </dd>
                                                </div>
                                                <div className="flex justify-between gap-2">
                                                    <dt className="text-muted-foreground">
                                                        Proveedor
                                                    </dt>
                                                    <dd className="text-right font-medium text-ink">
                                                        {selectedProject
                                                            .provider?.name ??
                                                            '—'}
                                                    </dd>
                                                </div>
                                                <div className="flex justify-between gap-2">
                                                    <dt className="text-muted-foreground">
                                                        Inicio
                                                    </dt>
                                                    <dd className="font-medium text-ink tabular-nums">
                                                        {formatDateLima(
                                                            selectedProject.start_date,
                                                        )}
                                                    </dd>
                                                </div>
                                                <div className="flex justify-between gap-2">
                                                    <dt className="text-muted-foreground">
                                                        Fin estimado
                                                    </dt>
                                                    <dd className="font-medium text-ink tabular-nums">
                                                        {formatDateLima(
                                                            selectedProject.end_date,
                                                        )}
                                                    </dd>
                                                </div>
                                                {selectedProject.description && (
                                                    <div className="border-t border-border-subtle pt-2.5">
                                                        <dt className="mb-1 text-muted-foreground">
                                                            Descripción
                                                        </dt>
                                                        <dd className="leading-relaxed text-foreground">
                                                            {
                                                                selectedProject.description
                                                            }
                                                        </dd>
                                                    </div>
                                                )}
                                            </dl>

                                            <div className="space-y-4 rounded-xl border border-border-subtle bg-surface-soft p-4">
                                                <ProgressDisplay
                                                    label="Avance promedio"
                                                    value={
                                                        selectedProject.average_progress ??
                                                        0
                                                    }
                                                />
                                                <div className="grid grid-cols-2 divide-x divide-border-subtle rounded-lg border border-border-subtle bg-card text-center text-xs">
                                                    <div className="p-2.5">
                                                        <p className="text-base font-semibold text-ink tabular-nums">
                                                            {selectedProject.requirements_count ??
                                                                0}
                                                        </p>
                                                        <p className="text-muted-foreground">
                                                            Requerimientos
                                                        </p>
                                                    </div>
                                                    <div className="p-2.5">
                                                        <p className="text-base font-semibold text-ink tabular-nums">
                                                            {selectedProject.active_members_count ??
                                                                0}
                                                        </p>
                                                        <p className="text-muted-foreground">
                                                            Integrantes
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {canCreate && (
                                                <div className="flex justify-end">
                                                    <Dialog
                                                        open={memberDialogOpen}
                                                        onOpenChange={(
                                                            nextOpen,
                                                        ) => {
                                                            setMemberDialogOpen(
                                                                nextOpen,
                                                            );
                                                            if (!nextOpen) {
                                                                memberForm.clearErrors();
                                                            }
                                                        }}
                                                    >
                                                        <DialogTrigger asChild>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                            >
                                                                <UserPlus
                                                                    className="size-4"
                                                                    aria-hidden="true"
                                                                />
                                                                <span>
                                                                    Agregar
                                                                    integrante
                                                                </span>
                                                            </Button>
                                                        </DialogTrigger>
                                                        <DialogContent>
                                                            <DialogHeader>
                                                                <DialogTitle className="text-ink">
                                                                    Agregar
                                                                    integrante a{' '}
                                                                    {
                                                                        selectedProject.code
                                                                    }
                                                                </DialogTitle>
                                                                <DialogDescription>
                                                                    Solo los
                                                                    usuarios
                                                                    autorizados
                                                                    de la
                                                                    organización
                                                                    proveedora o
                                                                    cliente
                                                                    pueden
                                                                    asignarse al
                                                                    proyecto.
                                                                </DialogDescription>
                                                            </DialogHeader>
                                                            <form
                                                                onSubmit={
                                                                    handleAddMember
                                                                }
                                                                className="space-y-4"
                                                            >
                                                                <FormErrorSummary
                                                                    errors={
                                                                        memberForm.errors
                                                                    }
                                                                />
                                                                <div className="space-y-1.5">
                                                                    <Label htmlFor="member-user">
                                                                        Usuario
                                                                        autorizado
                                                                        *
                                                                    </Label>
                                                                    <Select
                                                                        value={
                                                                            memberForm
                                                                                .data
                                                                                .user_id
                                                                        }
                                                                        onValueChange={(
                                                                            v,
                                                                        ) => {
                                                                            memberForm.setData(
                                                                                'user_id',
                                                                                v,
                                                                            );
                                                                            memberForm.clearErrors(
                                                                                'user_id',
                                                                            );
                                                                        }}
                                                                    >
                                                                        <SelectTrigger
                                                                            id="member-user"
                                                                            aria-invalid={Boolean(
                                                                                memberForm
                                                                                    .errors
                                                                                    .user_id,
                                                                            )}
                                                                            aria-describedby={
                                                                                memberForm
                                                                                    .errors
                                                                                    .user_id
                                                                                    ? 'member-user-error'
                                                                                    : undefined
                                                                            }
                                                                        >
                                                                            <SelectValue placeholder="Seleccionar usuario" />
                                                                        </SelectTrigger>
                                                                        <SelectContent>
                                                                            {candidatesForSelected.map(
                                                                                (
                                                                                    u,
                                                                                ) => (
                                                                                    <SelectItem
                                                                                        key={
                                                                                            u.id
                                                                                        }
                                                                                        value={String(
                                                                                            u.id,
                                                                                        )}
                                                                                    >
                                                                                        {
                                                                                            u.name
                                                                                        }{' '}
                                                                                        (
                                                                                        {
                                                                                            u.email
                                                                                        }
                                                                                        )
                                                                                    </SelectItem>
                                                                                ),
                                                                            )}
                                                                        </SelectContent>
                                                                    </Select>
                                                                    <FieldError
                                                                        id="member-user-error"
                                                                        message={
                                                                            memberForm
                                                                                .errors
                                                                                .user_id
                                                                        }
                                                                    />
                                                                </div>
                                                                <DialogFooter>
                                                                    <Button
                                                                        type="button"
                                                                        variant="outline"
                                                                        onClick={() =>
                                                                            setMemberDialogOpen(
                                                                                false,
                                                                            )
                                                                        }
                                                                    >
                                                                        Cancelar
                                                                    </Button>
                                                                    <Button
                                                                        type="submit"
                                                                        disabled={
                                                                            memberForm.processing
                                                                        }
                                                                    >
                                                                        {memberForm.processing
                                                                            ? 'Agregando...'
                                                                            : 'Agregar'}
                                                                    </Button>
                                                                </DialogFooter>
                                                            </form>
                                                        </DialogContent>
                                                    </Dialog>
                                                </div>
                                            )}

                                            <div className="divide-y divide-border-subtle rounded-xl border border-border-subtle">
                                                {(
                                                    selectedProject.project_members ??
                                                    []
                                                ).length === 0 ? (
                                                    <p className="px-4 py-6 text-center text-xs text-muted-foreground">
                                                        Este proyecto aún no
                                                        tiene integrantes
                                                        asignados.
                                                    </p>
                                                ) : (
                                                    (
                                                        selectedProject.project_members ??
                                                        []
                                                    ).map((pm) => (
                                                        <div
                                                            key={pm.id}
                                                            className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                                                        >
                                                            <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                                                <span
                                                                    aria-hidden="true"
                                                                    className="flex size-8 shrink-0 items-center justify-center rounded-full border border-status-info-border bg-accent text-xs font-semibold text-primary"
                                                                >
                                                                    {getInitials(
                                                                        pm.user
                                                                            .name,
                                                                    )}
                                                                </span>
                                                                <div className="min-w-0">
                                                                    <div className="flex flex-wrap items-center gap-2">
                                                                        <p className="truncate font-medium text-ink">
                                                                            {
                                                                                pm
                                                                                    .user
                                                                                    .name
                                                                            }
                                                                        </p>
                                                                        <SemanticBadge
                                                                            label={
                                                                                pm.is_active
                                                                                    ? 'Activo'
                                                                                    : 'Inactivo'
                                                                            }
                                                                            variant={
                                                                                pm.is_active
                                                                                    ? 'success'
                                                                                    : 'neutral'
                                                                            }
                                                                        />
                                                                    </div>
                                                                    <p className="truncate text-xs text-muted-foreground">
                                                                        {
                                                                            pm
                                                                                .user
                                                                                .email
                                                                        }{' '}
                                                                        ·{' '}
                                                                        {(
                                                                            pm
                                                                                .user
                                                                                .roles ??
                                                                            []
                                                                        )
                                                                            .map(
                                                                                (
                                                                                    r,
                                                                                ) =>
                                                                                    r.name,
                                                                            )
                                                                            .join(
                                                                                ', ',
                                                                            ) ||
                                                                            'Sin rol'}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            {canCreate && (
                                                                <Button
                                                                    type="button"
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={() =>
                                                                        toggleMemberStatus(
                                                                            pm.id,
                                                                            pm.is_active,
                                                                        )
                                                                    }
                                                                >
                                                                    {pm.is_active
                                                                        ? 'Desactivar'
                                                                        : 'Reactivar'}
                                                                </Button>
                                                            )}
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}

ProjectsIndex.layout = {
    breadcrumbs: [{ title: 'Proyectos', href: '/projects' }],
};
