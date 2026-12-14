import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ExternalLink,
    GitBranch,
    GitMerge,
    GitPullRequest,
    Plus,
    RefreshCw,
    RotateCcw,
    Webhook,
} from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';
import {
    GithubInstallationStatusBadge,
    GithubPrStateBadge,
    GithubWebhookStatusBadge,
    SemanticBadge,
} from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import { formatDateTimeLima } from '@/lib/domain';
import type { OrganizationSummary } from '@/types/auth';
import type {
    GithubInstallationItem,
    GithubPullRequestItem,
    GithubRepositoryItem,
    GithubWebhookEventItem,
    Paginated,
    ProjectItem,
} from '@/types/domain';

type GithubIntegrationPageProps = {
    projects: Pick<ProjectItem, 'id' | 'code' | 'name'>[];
    installations: GithubInstallationItem[];
    repositories: GithubRepositoryItem[];
    pullRequests: Paginated<GithubPullRequestItem>;
    webhookEvents: GithubWebhookEventItem[];
    organizations: OrganizationSummary[];
    filters: {
        project_id: string;
        state: string;
        unlinked_only: boolean;
    };
    permissions: {
        canManageInstallations: boolean;
        canManageRepositories: boolean;
        canManageWebhooks: boolean;
        isClient: boolean;
    };
};

type ActiveTab = 'pull_requests' | 'repositories' | 'installations' | 'webhooks';

export default function GithubIntegrationIndex({
    projects,
    installations,
    repositories,
    pullRequests,
    webhookEvents,
    organizations,
    filters,
    permissions,
}: GithubIntegrationPageProps) {
    const [activeTab, setActiveTab] = useState<ActiveTab>('pull_requests');
    const [projectId, setProjectId] = useState(filters.project_id || 'all');
    const [prState, setPrState] = useState(filters.state || 'all');
    const [unlinkedOnly, setUnlinkedOnly] = useState(filters.unlinked_only);
    const [installDialogOpen, setInstallDialogOpen] = useState(false);
    const [repoDialogOpen, setRepoDialogOpen] = useState(false);

    const installForm = useForm({
        organization_id: organizations[0] ? String(organizations[0].id) : '',
        github_installation_id: '',
        github_account_id: '',
        account_login: '',
        account_type: 'Organization',
    });

    const repoForm = useForm({
        project_id: projects[0] ? String(projects[0].id) : '',
        github_installation_id: installations[0]
            ? String(installations[0].id)
            : '',
        github_repository_id: '',
        owner: installations[0]?.account_login ?? '',
        name: '',
        html_url: '',
        default_branch: 'main',
        is_private: true,
    });

    const applyFilters = (overrides?: {
        project_id?: string;
        state?: string;
        unlinked_only?: boolean;
    }) => {
        const nextProject = overrides?.project_id ?? projectId;
        const nextState = overrides?.state ?? prState;
        const nextUnlinked = overrides?.unlinked_only ?? unlinkedOnly;

        router.get(
            '/integrations/github',
            {
                project_id:
                    nextProject && nextProject !== 'all'
                        ? nextProject
                        : undefined,
                state:
                    nextState && nextState !== 'all' ? nextState : undefined,
                unlinked_only: nextUnlinked ? 1 : undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleRegisterInstallation = (e: React.FormEvent) => {
        e.preventDefault();
        installForm.transform((data) => ({
            ...data,
            organization_id: Number(data.organization_id),
            github_installation_id: Number(data.github_installation_id),
            github_account_id: Number(data.github_account_id),
        }));
        installForm.post('/github/installations', {
            preserveScroll: true,
            onSuccess: () => {
                installForm.reset();
                setInstallDialogOpen(false);
            },
        });
    };

    const handleAttachRepo = (e: React.FormEvent) => {
        e.preventDefault();
        if (!repoForm.data.project_id) {
            return;
        }
        const computedUrl =
            repoForm.data.html_url ||
            `https://github.com/${repoForm.data.owner}/${repoForm.data.name}`;

        repoForm.transform((data) => ({
            github_installation_id: Number(data.github_installation_id),
            github_repository_id: Number(data.github_repository_id),
            owner: data.owner,
            name: data.name,
            full_name: `${data.owner}/${data.name}`,
            html_url: computedUrl,
            default_branch: data.default_branch,
            is_private: data.is_private,
        }));
        repoForm.post(
            `/projects/${repoForm.data.project_id}/github/repositories`,
            {
                preserveScroll: true,
                onSuccess: () => {
                    repoForm.reset();
                    setRepoDialogOpen(false);
                },
            },
        );
    };

    const toggleRepoActive = (repo: GithubRepositoryItem) => {
        router.patch(
            `/github/repositories/${repo.id}`,
            { is_active: !repo.is_active },
            { preserveScroll: true },
        );
    };

    const retryWebhook = (eventId: number) => {
        router.post(
            `/github/webhook-events/${eventId}/retry`,
            {},
            { preserveScroll: true },
        );
    };

    const activeReposCount = repositories.filter((r) => r.is_active).length;
    const mergedPrsCount = pullRequests.data.filter(
        (pr) => pr.state === 'merged',
    ).length;

    return (
        <>
            <Head title="Integración GitHub" />
            <div className="space-y-6">
                <PageHeader
                    title="Integración con GitHub"
                    description="Gestiona instalaciones de GitHub App, repositorios vinculados, Pull Requests sincronizados y eventos de webhooks."
                    actions={
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => router.reload()}
                            >
                                <RefreshCw className="mr-1.5 size-4" />
                                Actualizar
                            </Button>

                            {permissions.canManageRepositories &&
                                installations.length > 0 && (
                                    <Dialog
                                        open={repoDialogOpen}
                                        onOpenChange={setRepoDialogOpen}
                                    >
                                        <DialogTrigger asChild>
                                            <Button size="sm">
                                                <Plus className="mr-1.5 size-4" />
                                                Vincular repositorio
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>
                                                    Vincular repositorio a un
                                                    proyecto
                                                </DialogTitle>
                                            </DialogHeader>
                                            <form
                                                onSubmit={handleAttachRepo}
                                                className="space-y-3"
                                            >
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="space-y-1.5">
                                                        <Label>Proyecto *</Label>
                                                        <Select
                                                            value={
                                                                repoForm.data
                                                                    .project_id
                                                            }
                                                            onValueChange={(
                                                                v,
                                                            ) =>
                                                                repoForm.setData(
                                                                    'project_id',
                                                                    v,
                                                                )
                                                            }
                                                        >
                                                            <SelectTrigger>
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {projects.map(
                                                                    (p) => (
                                                                        <SelectItem
                                                                            key={
                                                                                p.id
                                                                            }
                                                                            value={String(
                                                                                p.id,
                                                                            )}
                                                                        >
                                                                            {
                                                                                p.code
                                                                            }{' '}
                                                                            —{' '}
                                                                            {
                                                                                p.name
                                                                            }
                                                                        </SelectItem>
                                                                    ),
                                                                )}
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <Label>
                                                            Instalación *
                                                        </Label>
                                                        <Select
                                                            value={
                                                                repoForm.data
                                                                    .github_installation_id
                                                            }
                                                            onValueChange={(
                                                                v,
                                                            ) =>
                                                                repoForm.setData(
                                                                    'github_installation_id',
                                                                    v,
                                                                )
                                                            }
                                                        >
                                                            <SelectTrigger>
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {installations.map(
                                                                    (inst) => (
                                                                        <SelectItem
                                                                            key={
                                                                                inst.id
                                                                            }
                                                                            value={String(
                                                                                inst.id,
                                                                            )}
                                                                        >
                                                                            {
                                                                                inst.account_login
                                                                            }
                                                                        </SelectItem>
                                                                    ),
                                                                )}
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="space-y-1.5">
                                                        <Label htmlFor="repo-owner">
                                                            Owner *
                                                        </Label>
                                                        <Input
                                                            id="repo-owner"
                                                            value={
                                                                repoForm.data
                                                                    .owner
                                                            }
                                                            onChange={(e) =>
                                                                repoForm.setData(
                                                                    'owner',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="Abytex-Trace"
                                                        />
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <Label htmlFor="repo-name">
                                                            Nombre del repo *
                                                        </Label>
                                                        <Input
                                                            id="repo-name"
                                                            value={
                                                                repoForm.data
                                                                    .name
                                                            }
                                                            onChange={(e) =>
                                                                repoForm.setData(
                                                                    'name',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="abytex-trace"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="space-y-1.5">
                                                        <Label htmlFor="repo-ext-id">
                                                            GitHub Repository ID
                                                            *
                                                        </Label>
                                                        <Input
                                                            id="repo-ext-id"
                                                            type="number"
                                                            value={
                                                                repoForm.data
                                                                    .github_repository_id
                                                            }
                                                            onChange={(e) =>
                                                                repoForm.setData(
                                                                    'github_repository_id',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                        />
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <Label htmlFor="repo-branch">
                                                            Rama principal
                                                        </Label>
                                                        <Input
                                                            id="repo-branch"
                                                            value={
                                                                repoForm.data
                                                                    .default_branch
                                                            }
                                                            onChange={(e) =>
                                                                repoForm.setData(
                                                                    'default_branch',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                        />
                                                    </div>
                                                </div>
                                                {repoForm.errors
                                                    .github_repository_id && (
                                                    <p className="text-xs text-destructive">
                                                        {
                                                            repoForm.errors
                                                                .github_repository_id
                                                        }
                                                    </p>
                                                )}
                                                <DialogFooter>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        onClick={() =>
                                                            setRepoDialogOpen(
                                                                false,
                                                            )
                                                        }
                                                    >
                                                        Cancelar
                                                    </Button>
                                                    <Button
                                                        type="submit"
                                                        disabled={
                                                            repoForm.processing
                                                        }
                                                    >
                                                        Vincular
                                                    </Button>
                                                </DialogFooter>
                                            </form>
                                        </DialogContent>
                                    </Dialog>
                                )}
                        </div>
                    }
                />

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card className="rounded-xl border shadow-xs">
                        <CardContent className="flex items-center gap-4 p-5">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
                                <GitBranch className="size-5" />
                            </div>
                            <div>
                                <p className="text-2xl font-semibold text-foreground tabular-nums">
                                    {activeReposCount}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Repositorios activos
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-xl border shadow-xs">
                        <CardContent className="flex items-center gap-4 p-5">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
                                <GitPullRequest className="size-5" />
                            </div>
                            <div>
                                <p className="text-2xl font-semibold text-foreground tabular-nums">
                                    {pullRequests.total}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Pull Requests sincronizados
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-xl border shadow-xs">
                        <CardContent className="flex items-center gap-4 p-5">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-[#ede9fe] text-[#6d28d9]">
                                <GitMerge className="size-5" />
                            </div>
                            <div>
                                <p className="text-2xl font-semibold text-foreground tabular-nums">
                                    {mergedPrsCount}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    PRs fusionados (en página)
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-xl border shadow-xs">
                        <CardContent className="flex items-center gap-4 p-5">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-[#dcfce7] text-[#166534]">
                                <Webhook className="size-5" />
                            </div>
                            <div>
                                <p className="text-2xl font-semibold text-foreground tabular-nums">
                                    {installations.length}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Instalaciones conectadas
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="flex flex-wrap gap-2 border-b border-border">
                    {(
                        [
                            ['pull_requests', `Pull Requests (${pullRequests.total})`],
                            ['repositories', `Repositorios (${repositories.length})`],
                            ...(!permissions.isClient
                                ? [
                                      [
                                          'installations',
                                          `Instalaciones (${installations.length})`,
                                      ],
                                  ]
                                : []),
                            ...(permissions.canManageWebhooks
                                ? [
                                      [
                                          'webhooks',
                                          `Webhooks (${webhookEvents.length})`,
                                      ],
                                  ]
                                : []),
                        ] as [ActiveTab, string][]
                    ).map(([key, label]) => (
                        <button
                            key={key}
                            type="button"
                            onClick={() => setActiveTab(key)}
                            className={`border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                                activeTab === key
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {activeTab === 'pull_requests' && (
                    <div className="space-y-4">
                        <Card className="rounded-xl border shadow-xs">
                            <CardContent className="flex flex-wrap items-center gap-3 p-4">
                                <Select
                                    value={projectId}
                                    onValueChange={(v) => {
                                        setProjectId(v);
                                        applyFilters({ project_id: v });
                                    }}
                                >
                                    <SelectTrigger className="h-9 w-52">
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

                                <Select
                                    value={prState}
                                    onValueChange={(v) => {
                                        setPrState(v);
                                        applyFilters({ state: v });
                                    }}
                                >
                                    <SelectTrigger className="h-9 w-48">
                                        <SelectValue placeholder="Estado del PR" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Estado: Todos
                                        </SelectItem>
                                        <SelectItem value="open">
                                            Abierto
                                        </SelectItem>
                                        <SelectItem value="merged">
                                            Fusionado
                                        </SelectItem>
                                        <SelectItem value="closed">
                                            Cerrado sin fusionar
                                        </SelectItem>
                                    </SelectContent>
                                </Select>

                                <Button
                                    type="button"
                                    size="sm"
                                    variant={
                                        unlinkedOnly ? 'default' : 'outline'
                                    }
                                    onClick={() => {
                                        const next = !unlinkedOnly;
                                        setUnlinkedOnly(next);
                                        applyFilters({ unlinked_only: next });
                                    }}
                                >
                                    Solo sin vincular
                                </Button>

                                {(filters.project_id ||
                                    filters.state ||
                                    filters.unlinked_only) && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => {
                                            setProjectId('all');
                                            setPrState('all');
                                            setUnlinkedOnly(false);
                                            router.get(
                                                '/integrations/github',
                                                {},
                                                { replace: true },
                                            );
                                        }}
                                    >
                                        <RotateCcw className="mr-1.5 size-3.5" />
                                        Limpiar
                                    </Button>
                                )}
                            </CardContent>
                        </Card>

                        {pullRequests.data.length === 0 ? (
                            <EmptyState
                                icon={GitPullRequest}
                                title="Sin Pull Requests sincronizados"
                                description="Cuando se abran o actualicen Pull Requests en tus repositorios conectados aparecerán aquí automáticamente."
                            />
                        ) : (
                            <Card className="rounded-xl border shadow-xs">
                                <CardContent className="p-0">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-sm">
                                            <thead>
                                                <tr className="border-b border-border bg-secondary/60 text-xs font-medium text-muted-foreground">
                                                    <th className="px-4 py-3">
                                                        Pull Request
                                                    </th>
                                                    <th className="px-4 py-3">
                                                        Repositorio
                                                    </th>
                                                    <th className="px-4 py-3">
                                                        Estado técnico
                                                    </th>
                                                    <th className="px-4 py-3">
                                                        Requerimientos
                                                        vinculados
                                                    </th>
                                                    <th className="px-4 py-3 text-right">
                                                        Actualizado
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-border/60">
                                                {pullRequests.data.map((pr) => (
                                                    <tr
                                                        key={pr.id}
                                                        className="hover:bg-accent/40"
                                                    >
                                                        <td className="px-4 py-3">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-mono text-xs font-semibold text-primary">
                                                                    #{pr.number}
                                                                </span>
                                                                <span className="font-medium text-foreground">
                                                                    {pr.title}
                                                                </span>
                                                                {pr.html_url && (
                                                                    <a
                                                                        href={
                                                                            pr.html_url
                                                                        }
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                        aria-label="Abrir en GitHub"
                                                                        className="text-muted-foreground hover:text-primary"
                                                                    >
                                                                        <ExternalLink className="size-3.5" />
                                                                    </a>
                                                                )}
                                                            </div>
                                                            {pr.head_branch && (
                                                                <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                                                                    {
                                                                        pr.head_branch
                                                                    }{' '}
                                                                    →{' '}
                                                                    {
                                                                        pr.base_branch
                                                                    }
                                                                    {pr.author_login
                                                                        ? ` · @${pr.author_login}`
                                                                        : ''}
                                                                </p>
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-3 text-xs text-foreground">
                                                            {pr.repository_full_name ??
                                                                pr.repository_name ??
                                                                '—'}
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <GithubPrStateBadge
                                                                state={pr.state}
                                                                isDraft={
                                                                    pr.is_draft
                                                                }
                                                            />
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            {(
                                                                pr.requirements ??
                                                                []
                                                            ).length > 0 ? (
                                                                <div className="flex flex-wrap gap-1">
                                                                    {pr.requirements!.map(
                                                                        (
                                                                            req,
                                                                        ) => (
                                                                            <Link
                                                                                key={
                                                                                    req.id
                                                                                }
                                                                                href={`/requirements/${req.id}`}
                                                                                className="rounded-md bg-accent px-2 py-0.5 font-mono text-xs font-semibold text-primary hover:underline"
                                                                            >
                                                                                {
                                                                                    req.code
                                                                                }
                                                                            </Link>
                                                                        ),
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <SemanticBadge
                                                                    label="PR sin vincular"
                                                                    variant="neutral"
                                                                />
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-3 text-right text-xs text-muted-foreground tabular-nums">
                                                            {formatDateTimeLima(
                                                                pr.github_updated_at,
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                )}

                {activeTab === 'repositories' && (
                    <Card className="rounded-xl border shadow-xs">
                        <CardContent className="p-0">
                            {repositories.length === 0 ? (
                                <div className="p-6">
                                    <EmptyState
                                        icon={GitBranch}
                                        title="No hay repositorios vinculados"
                                        description="Vincula un repositorio autorizado de tu GitHub App a un proyecto."
                                    />
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-border bg-secondary/60 text-xs font-medium text-muted-foreground">
                                                <th className="px-4 py-3">
                                                    Repositorio
                                                </th>
                                                <th className="px-4 py-3">
                                                    Proyecto
                                                </th>
                                                <th className="px-4 py-3">
                                                    Rama base
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    PRs
                                                </th>
                                                <th className="px-4 py-3">
                                                    Estado
                                                </th>
                                                {permissions.canManageRepositories && (
                                                    <th className="px-4 py-3 text-right">
                                                        Acción
                                                    </th>
                                                )}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border/60">
                                            {repositories.map((repo) => (
                                                <tr
                                                    key={repo.id}
                                                    className="hover:bg-accent/40"
                                                >
                                                    <td className="px-4 py-3 font-medium text-foreground">
                                                        {repo.full_name}
                                                    </td>
                                                    <td className="px-4 py-3 text-xs text-foreground">
                                                        {repo.project?.code ??
                                                            '—'}
                                                    </td>
                                                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                                        {repo.default_branch}
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                                                        {repo.pull_requests_count ??
                                                            0}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <SemanticBadge
                                                            label={
                                                                repo.is_active
                                                                    ? 'Activo'
                                                                    : 'Inactivo'
                                                            }
                                                            variant={
                                                                repo.is_active
                                                                    ? 'success'
                                                                    : 'neutral'
                                                            }
                                                        />
                                                    </td>
                                                    {permissions.canManageRepositories && (
                                                        <td className="px-4 py-3 text-right">
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() =>
                                                                    toggleRepoActive(
                                                                        repo,
                                                                    )
                                                                }
                                                            >
                                                                {repo.is_active
                                                                    ? 'Desactivar'
                                                                    : 'Reactivar'}
                                                            </Button>
                                                        </td>
                                                    )}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}

                {activeTab === 'installations' && !permissions.isClient && (
                    <div className="space-y-4">
                        {permissions.canManageInstallations && (
                            <div className="flex justify-end">
                                <Dialog
                                    open={installDialogOpen}
                                    onOpenChange={setInstallDialogOpen}
                                >
                                    <DialogTrigger asChild>
                                        <Button size="sm" variant="outline">
                                            <Plus className="mr-1.5 size-4" />
                                            Registrar instalación
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>
                                                Registrar instalación de GitHub
                                                App
                                            </DialogTitle>
                                        </DialogHeader>
                                        <form
                                            onSubmit={
                                                handleRegisterInstallation
                                            }
                                            className="space-y-3"
                                        >
                                            <div className="space-y-1.5">
                                                <Label>Organización *</Label>
                                                <Select
                                                    value={
                                                        installForm.data
                                                            .organization_id
                                                    }
                                                    onValueChange={(v) =>
                                                        installForm.setData(
                                                            'organization_id',
                                                            v,
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {organizations.map(
                                                            (org) => (
                                                                <SelectItem
                                                                    key={org.id}
                                                                    value={String(
                                                                        org.id,
                                                                    )}
                                                                >
                                                                    {org.name}
                                                                </SelectItem>
                                                            ),
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="space-y-1.5">
                                                    <Label htmlFor="inst-id">
                                                        Installation ID *
                                                    </Label>
                                                    <Input
                                                        id="inst-id"
                                                        type="number"
                                                        value={
                                                            installForm.data
                                                                .github_installation_id
                                                        }
                                                        onChange={(e) =>
                                                            installForm.setData(
                                                                'github_installation_id',
                                                                e.target.value,
                                                            )
                                                        }
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label htmlFor="acc-id">
                                                        Account ID *
                                                    </Label>
                                                    <Input
                                                        id="acc-id"
                                                        type="number"
                                                        value={
                                                            installForm.data
                                                                .github_account_id
                                                        }
                                                        onChange={(e) =>
                                                            installForm.setData(
                                                                'github_account_id',
                                                                e.target.value,
                                                            )
                                                        }
                                                    />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="space-y-1.5">
                                                    <Label htmlFor="acc-login">
                                                        Account login *
                                                    </Label>
                                                    <Input
                                                        id="acc-login"
                                                        value={
                                                            installForm.data
                                                                .account_login
                                                        }
                                                        onChange={(e) =>
                                                            installForm.setData(
                                                                'account_login',
                                                                e.target.value,
                                                            )
                                                        }
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label>Tipo *</Label>
                                                    <Select
                                                        value={
                                                            installForm.data
                                                                .account_type
                                                        }
                                                        onValueChange={(v) =>
                                                            installForm.setData(
                                                                'account_type',
                                                                v,
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Organization">
                                                                Organization
                                                            </SelectItem>
                                                            <SelectItem value="User">
                                                                User
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                            <DialogFooter>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={() =>
                                                        setInstallDialogOpen(
                                                            false,
                                                        )
                                                    }
                                                >
                                                    Cancelar
                                                </Button>
                                                <Button
                                                    type="submit"
                                                    disabled={
                                                        installForm.processing
                                                    }
                                                >
                                                    Guardar
                                                </Button>
                                            </DialogFooter>
                                        </form>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        )}

                        <Card className="rounded-xl border shadow-xs">
                            <CardContent className="p-0">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-border bg-secondary/60 text-xs font-medium text-muted-foreground">
                                                <th className="px-4 py-3">
                                                    Cuenta GitHub
                                                </th>
                                                <th className="px-4 py-3">
                                                    Organización
                                                </th>
                                                <th className="px-4 py-3">
                                                    Installation ID
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    Repositorios
                                                </th>
                                                <th className="px-4 py-3">
                                                    Estado
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border/60">
                                            {installations.map((inst) => (
                                                <tr
                                                    key={inst.id}
                                                    className="hover:bg-accent/40"
                                                >
                                                    <td className="px-4 py-3 font-medium text-foreground">
                                                        {inst.account_login}{' '}
                                                        <span className="text-xs text-muted-foreground">
                                                            ({inst.account_type}
                                                            )
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-xs text-foreground">
                                                        {inst.organization
                                                            ?.name ?? '—'}
                                                    </td>
                                                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                                        {
                                                            inst.github_installation_id
                                                        }
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                                                        {inst.repositories_count ??
                                                            0}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <GithubInstallationStatusBadge
                                                            status={inst.status}
                                                        />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {activeTab === 'webhooks' && permissions.canManageWebhooks && (
                    <Card className="rounded-xl border shadow-xs">
                        <CardContent className="p-0">
                            {webhookEvents.length === 0 ? (
                                <div className="p-6">
                                    <EmptyState
                                        icon={Webhook}
                                        title="Sin entregas de webhooks aún"
                                        description="Las entregas recibidas en POST /api/webhooks/github aparecerán aquí con su estado de procesamiento."
                                    />
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-border bg-secondary/60 text-xs font-medium text-muted-foreground">
                                                <th className="px-4 py-3">
                                                    Recibido
                                                </th>
                                                <th className="px-4 py-3">
                                                    Evento
                                                </th>
                                                <th className="px-4 py-3">
                                                    Repositorio
                                                </th>
                                                <th className="px-4 py-3">
                                                    Estado
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    Intentos
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    Acción
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border/60">
                                            {webhookEvents.map((ev) => (
                                                <tr
                                                    key={ev.id}
                                                    className="hover:bg-accent/40"
                                                >
                                                    <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                                                        {formatDateTimeLima(
                                                            ev.received_at,
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="font-mono text-xs font-medium text-foreground">
                                                            {ev.event_type}
                                                            {ev.action
                                                                ? `.${ev.action}`
                                                                : ''}
                                                        </div>
                                                        <div className="max-w-xs truncate font-mono text-[11px] text-muted-foreground">
                                                            {ev.delivery_id}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 text-xs text-foreground">
                                                        {ev.repository
                                                            ?.full_name ?? '—'}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <GithubWebhookStatusBadge
                                                            status={ev.status}
                                                        />
                                                        {ev.error_message && (
                                                            <p className="mt-1 max-w-xs truncate text-xs text-destructive">
                                                                {
                                                                    ev.error_message
                                                                }
                                                            </p>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-right text-xs tabular-nums">
                                                        {ev.attempts}
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        {ev.status ===
                                                            'failed' && (
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() =>
                                                                    retryWebhook(
                                                                        ev.id,
                                                                    )
                                                                }
                                                            >
                                                                Reintentar
                                                            </Button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}

GithubIntegrationIndex.layout = {
    breadcrumbs: [
        { title: 'Integraciones', href: '/integrations/github' },
        { title: 'GitHub', href: '/integrations/github' },
    ],
};
