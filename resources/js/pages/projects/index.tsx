import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ClipboardList,
    FolderKanban,
    Pencil,
    Plus,
    Search,
    UserPlus,
    Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';
import { ProgressDisplay } from '@/components/shared/progress-display';
import { ProjectStatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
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
        if (!selectedProject || !memberForm.data.user_id) {
            return;
        }
        memberForm.post(`/projects/${selectedProject.id}/members`, {
            preserveScroll: true,
            onSuccess: () => {
                memberForm.reset();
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
                <PageHeader
                    title="Proyectos"
                    description="Gestiona los proyectos autorizados, sus integrantes y el progreso general."
                    actions={
                        canCreate ? (
                            <Button asChild>
                                <Link href="/projects/create">
                                    <Plus className="mr-1.5 size-4" />
                                    Nuevo proyecto
                                </Link>
                            </Button>
                        ) : undefined
                    }
                />

                <div className="grid gap-4 sm:grid-cols-3">
                    <Card className="rounded-xl border shadow-xs">
                        <CardContent className="flex items-center gap-4 p-5">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
                                <FolderKanban className="size-5" />
                            </div>
                            <div>
                                <p className="text-2xl font-semibold text-foreground tabular-nums">
                                    {activeProjectsCount}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Proyectos activos
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="rounded-xl border shadow-xs">
                        <CardContent className="flex items-center gap-4 p-5">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
                                <ClipboardList className="size-5" />
                            </div>
                            <div>
                                <p className="text-2xl font-semibold text-foreground tabular-nums">
                                    {totalRequirements}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Requerimientos totales
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="rounded-xl border shadow-xs">
                        <CardContent className="flex items-center gap-4 p-5">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-[#dcfce7] text-[#166534]">
                                <Users className="size-5" />
                            </div>
                            <div>
                                <p className="text-2xl font-semibold text-foreground tabular-nums">
                                    {totalMembers}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Integrantes en proyectos
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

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
                        <Card className="rounded-xl border shadow-xs lg:col-span-6">
                            <CardContent className="space-y-4 p-5">
                                <div className="flex flex-wrap gap-2">
                                    <div className="relative min-w-48 flex-1">
                                        <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                                        <Input
                                            value={search}
                                            onChange={(e) =>
                                                setSearch(e.target.value)
                                            }
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    applyFilters(
                                                        search,
                                                        status,
                                                    );
                                                }
                                            }}
                                            placeholder="Buscar proyecto..."
                                            className="h-9 pl-9"
                                        />
                                    </div>
                                    <Select
                                        value={status}
                                        onValueChange={(val) => {
                                            setStatus(val);
                                            applyFilters(search, val);
                                        }}
                                    >
                                        <SelectTrigger className="h-9 w-40">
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

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-border bg-secondary/60 text-xs font-medium text-muted-foreground">
                                                <th className="px-3 py-2.5">
                                                    Proyecto
                                                </th>
                                                <th className="px-3 py-2.5">
                                                    Cliente
                                                </th>
                                                <th className="px-3 py-2.5">
                                                    Progreso
                                                </th>
                                                <th className="px-3 py-2.5">
                                                    Estado
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border/60">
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
                                                        className={`cursor-pointer transition-colors ${
                                                            isSelected
                                                                ? 'bg-accent/70'
                                                                : 'hover:bg-accent/40'
                                                        }`}
                                                    >
                                                        <td className="px-3 py-3">
                                                            <div className="font-semibold text-foreground">
                                                                {project.code}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">
                                                                {project.name}
                                                            </div>
                                                        </td>
                                                        <td className="px-3 py-3 text-xs text-foreground">
                                                            {project.client
                                                                ?.name ?? '—'}
                                                        </td>
                                                        <td className="w-32 px-3 py-3">
                                                            <ProgressDisplay
                                                                value={
                                                                    project.average_progress ??
                                                                    0
                                                                }
                                                            />
                                                        </td>
                                                        <td className="px-3 py-3">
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

                                <div className="flex items-center justify-between border-t border-border/60 pt-3 text-xs text-muted-foreground">
                                    <span>
                                        Mostrando {projects.from ?? 0}–
                                        {projects.to ?? 0} de {projects.total}{' '}
                                        proyectos
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        {selectedProject && (
                            <Card className="rounded-xl border shadow-xs lg:col-span-6">
                                <CardHeader className="flex flex-row items-start justify-between gap-3 border-b border-border/60 pb-4">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <CardTitle className="text-lg font-semibold text-foreground">
                                                {selectedProject.code}
                                            </CardTitle>
                                            <ProjectStatusBadge
                                                status={selectedProject.status}
                                            />
                                        </div>
                                        <p className="mt-0.5 text-sm text-muted-foreground">
                                            {selectedProject.name}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {canCreate && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                asChild
                                            >
                                                <Link
                                                    href={`/projects/${selectedProject.id}/edit`}
                                                >
                                                    <Pencil className="mr-1.5 size-3.5" />
                                                    Editar
                                                </Link>
                                            </Button>
                                        )}
                                        <Button size="sm" asChild>
                                            <Link
                                                href={`/requirements?project_id=${selectedProject.id}`}
                                            >
                                                Ver requerimientos
                                            </Link>
                                        </Button>
                                    </div>
                                </CardHeader>

                                <CardContent className="space-y-5 p-5">
                                    <div className="flex gap-4 border-b border-border/60 text-sm">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setActiveTab('summary')
                                            }
                                            className={`border-b-2 pb-2 font-medium transition-colors ${
                                                activeTab === 'summary'
                                                    ? 'border-primary text-primary'
                                                    : 'border-transparent text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            Resumen
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setActiveTab('members')
                                            }
                                            className={`border-b-2 pb-2 font-medium transition-colors ${
                                                activeTab === 'members'
                                                    ? 'border-primary text-primary'
                                                    : 'border-transparent text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            Integrantes (
                                            {selectedProject.project_members
                                                ?.length ?? 0}
                                            )
                                        </button>
                                    </div>

                                    {activeTab === 'summary' ? (
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <div className="space-y-2.5 text-sm">
                                                <div className="flex justify-between gap-2">
                                                    <span className="text-muted-foreground">
                                                        Cliente:
                                                    </span>
                                                    <span className="font-medium text-foreground">
                                                        {selectedProject.client
                                                            ?.name ?? '—'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between gap-2">
                                                    <span className="text-muted-foreground">
                                                        Proveedor:
                                                    </span>
                                                    <span className="font-medium text-foreground">
                                                        {selectedProject
                                                            .provider?.name ??
                                                            '—'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between gap-2">
                                                    <span className="text-muted-foreground">
                                                        Inicio:
                                                    </span>
                                                    <span className="font-medium text-foreground">
                                                        {formatDateLima(
                                                            selectedProject.start_date,
                                                        )}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between gap-2">
                                                    <span className="text-muted-foreground">
                                                        Fin estimado:
                                                    </span>
                                                    <span className="font-medium text-foreground">
                                                        {formatDateLima(
                                                            selectedProject.end_date,
                                                        )}
                                                    </span>
                                                </div>
                                                {selectedProject.description && (
                                                    <p className="pt-2 text-xs leading-relaxed text-muted-foreground">
                                                        {
                                                            selectedProject.description
                                                        }
                                                    </p>
                                                )}
                                            </div>

                                            <div className="space-y-4 rounded-lg border border-border/60 bg-secondary/40 p-4">
                                                <ProgressDisplay
                                                    label="Avance promedio (requerimientos)"
                                                    value={
                                                        selectedProject.average_progress ??
                                                        0
                                                    }
                                                />
                                                <div className="space-y-1.5 text-xs">
                                                    <div className="flex justify-between">
                                                        <span className="text-muted-foreground">
                                                            Requerimientos
                                                        </span>
                                                        <span className="font-semibold text-primary tabular-nums">
                                                            {selectedProject.requirements_count ??
                                                                0}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-muted-foreground">
                                                            Integrantes activos
                                                        </span>
                                                        <span className="font-semibold text-primary tabular-nums">
                                                            {selectedProject.active_members_count ??
                                                                0}
                                                        </span>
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
                                                        onOpenChange={
                                                            setMemberDialogOpen
                                                        }
                                                    >
                                                        <DialogTrigger asChild>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                            >
                                                                <UserPlus className="mr-1.5 size-4" />
                                                                Agregar
                                                                integrante
                                                            </Button>
                                                        </DialogTrigger>
                                                        <DialogContent>
                                                            <DialogHeader>
                                                                <DialogTitle>
                                                                    Agregar
                                                                    integrante a{' '}
                                                                    {
                                                                        selectedProject.code
                                                                    }
                                                                </DialogTitle>
                                                            </DialogHeader>
                                                            <form
                                                                onSubmit={
                                                                    handleAddMember
                                                                }
                                                                className="space-y-4"
                                                            >
                                                                <div className="space-y-2">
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
                                                                        ) =>
                                                                            memberForm.setData(
                                                                                'user_id',
                                                                                v,
                                                                            )
                                                                        }
                                                                    >
                                                                        <SelectTrigger id="member-user">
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
                                                                    {memberForm
                                                                        .errors
                                                                        .user_id && (
                                                                        <p className="text-xs text-destructive">
                                                                            {
                                                                                memberForm
                                                                                    .errors
                                                                                    .user_id
                                                                            }
                                                                        </p>
                                                                    )}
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
                                                                        Agregar
                                                                    </Button>
                                                                </DialogFooter>
                                                            </form>
                                                        </DialogContent>
                                                    </Dialog>
                                                </div>
                                            )}

                                            <div className="divide-y divide-border/60 rounded-lg border border-border/60">
                                                {(
                                                    selectedProject.project_members ??
                                                    []
                                                ).map((pm) => (
                                                    <div
                                                        key={pm.id}
                                                        className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm"
                                                    >
                                                        <div>
                                                            <p className="font-medium text-foreground">
                                                                {pm.user.name}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {pm.user.email}{' '}
                                                                ·{' '}
                                                                {(
                                                                    pm.user
                                                                        .roles ??
                                                                    []
                                                                )
                                                                    .map(
                                                                        (r) =>
                                                                            r.name,
                                                                    )
                                                                    .join(
                                                                        ', ',
                                                                    ) ||
                                                                    'Sin rol'}
                                                            </p>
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
                                                ))}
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
