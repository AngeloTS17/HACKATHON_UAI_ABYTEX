import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle2,
    Download,
    ExternalLink,
    FileText,
    Film,
    GitPullRequest,
    Image as ImageIcon,
    Link2,
    Plus,
    RotateCcw,
    TrendingUp,
    Unlink,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { ProgressDisplay } from '@/components/shared/progress-display';
import {
    GithubPrStateBadge,
    RequirementPriorityBadge,
    RequirementStatusBadge,
    RiskSeverityBadge,
    RiskStatusBadge,
} from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';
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
import {
    formatDateLima,
    formatDateTimeLima,
    formatFileSize,
} from '@/lib/domain';
import type {
    EvidenceItem,
    GithubPullRequestItem,
    RequirementItem,
    RequirementUpdateItem,
    RiskItem,
    RiskStatus,
    TechnicalIntegrationSummary,
} from '@/types/domain';

type RequirementShowProps = {
    requirement: RequirementItem;
    pullRequests: GithubPullRequestItem[];
    technicalIntegration: TechnicalIntegrationSummary;
    availablePullRequests: GithubPullRequestItem[];
    permissions: {
        canUpdate: boolean;
        canRecordUpdate: boolean;
        canCreateRisk: boolean;
        canClose: boolean;
        canReopen: boolean;
    };
};

type TimelineEvent =
    | {
          kind: 'update';
          id: string;
          sortId: number;
          date: string;
          data: RequirementUpdateItem;
      }
    | {
          kind: 'risk';
          id: string;
          sortId: number;
          date: string;
          data: RiskItem;
      }
    | {
          kind: 'github';
          id: string;
          sortId: number;
          date: string;
          data: GithubPullRequestItem;
      };

export default function RequirementShow({
    requirement,
    pullRequests = [],
    technicalIntegration,
    availablePullRequests = [],
    permissions,
}: RequirementShowProps) {
    const [filter, setFilter] = useState<'all' | 'update' | 'github' | 'risk'>(
        'all',
    );
    const [closeOpen, setCloseOpen] = useState(false);
    const [reopenOpen, setReopenOpen] = useState(false);
    const [linkPrOpen, setLinkPrOpen] = useState(false);

    const closeForm = useForm({
        closure_notes: '',
    });

    const reopenForm = useForm({
        reason: '',
        new_status: 'in_progress',
        new_progress: String(requirement.progress),
    });

    const linkPrForm = useForm({
        pull_request_id: availablePullRequests[0]
            ? String(availablePullRequests[0].id)
            : '',
    });

    const events = useMemo<TimelineEvent[]>(() => {
        const updateEvents: TimelineEvent[] = (requirement.updates ?? []).map(
            (u) => ({
                kind: 'update',
                id: `update-${u.id}`,
                sortId: u.id,
                date: u.created_at,
                data: u,
            }),
        );
        const riskEvents: TimelineEvent[] = (requirement.risks ?? []).map(
            (r) => ({
                kind: 'risk',
                id: `risk-${r.id}`,
                sortId: r.id,
                date: r.created_at,
                data: r,
            }),
        );
        const githubEvents: TimelineEvent[] = pullRequests.map((pr) => ({
            kind: 'github',
            id: `github-${pr.id}`,
            sortId: pr.id,
            date: pr.merged_at ?? pr.github_updated_at,
            data: pr,
        }));

        return [...updateEvents, ...riskEvents, ...githubEvents]
            .filter((ev) => filter === 'all' || ev.kind === filter)
            .sort((a, b) => {
                const diff =
                    new Date(b.date).getTime() - new Date(a.date).getTime();
                return diff !== 0 ? diff : b.sortId - a.sortId;
            });
    }, [requirement.updates, requirement.risks, pullRequests, filter]);

    const openRisks = (requirement.risks ?? []).filter(
        (r) => r.status === 'open' || r.status === 'monitoring',
    );

    const handleClose = (e: React.FormEvent) => {
        e.preventDefault();
        closeForm.post(`/requirements/${requirement.id}/close`, {
            onSuccess: () => {
                closeForm.reset();
                setCloseOpen(false);
            },
        });
    };

    const handleReopen = (e: React.FormEvent) => {
        e.preventDefault();
        reopenForm.post(`/requirements/${requirement.id}/reopen`, {
            onSuccess: () => {
                reopenForm.reset();
                setReopenOpen(false);
            },
        });
    };

    const handleLinkPr = (e: React.FormEvent) => {
        e.preventDefault();
        if (!linkPrForm.data.pull_request_id) {
            return;
        }
        linkPrForm.transform((data) => ({
            pull_request_id: Number(data.pull_request_id),
        }));
        linkPrForm.post(`/requirements/${requirement.id}/pull-requests`, {
            preserveScroll: true,
            onSuccess: () => {
                linkPrForm.reset();
                setLinkPrOpen(false);
            },
        });
    };

    const handleUnlinkPr = (prId: number) => {
        router.delete(`/requirements/${requirement.id}/pull-requests/${prId}`, {
            preserveScroll: true,
        });
    };

    const handleRiskStatusChange = (riskId: number, status: RiskStatus) => {
        router.patch(
            `/risks/${riskId}`,
            { status },
            { preserveScroll: true },
        );
    };

    const renderEvidenceIcon = (ev: EvidenceItem) => {
        if (ev.type === 'image') {
            return <ImageIcon className="size-4 text-primary" />;
        }
        if (ev.type === 'video') {
            return <Film className="size-4 text-primary" />;
        }
        return <FileText className="size-4 text-primary" />;
    };

    return (
        <>
            <Head title={`${requirement.code} — ${requirement.title}`} />
            <div className="space-y-6">
                <PageHeader
                    title={requirement.title}
                    description={requirement.description}
                    badge={
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge
                                variant="outline"
                                className="rounded-md bg-accent font-mono text-xs font-semibold text-primary"
                            >
                                {requirement.code}
                            </Badge>
                            <RequirementStatusBadge
                                status={requirement.status}
                            />
                            <RequirementPriorityBadge
                                priority={requirement.priority}
                            />
                            {requirement.category && (
                                <Badge
                                    variant="outline"
                                    className="rounded-md bg-secondary text-xs text-foreground"
                                >
                                    {requirement.category.name}
                                </Badge>
                            )}
                        </div>
                    }
                    actions={
                        <div className="flex flex-wrap items-center gap-2">
                            {permissions.canRecordUpdate &&
                                requirement.status !== 'closed' && (
                                    <Button asChild>
                                        <Link
                                            href={`/requirements/${requirement.id}/updates/create`}
                                        >
                                            <Plus className="mr-1.5 size-4" />
                                            Registrar avance
                                        </Link>
                                    </Button>
                                )}

                            {permissions.canCreateRisk && (
                                <Button variant="outline" asChild>
                                    <Link
                                        href={`/requirements/${requirement.id}/risks/create`}
                                    >
                                        <AlertTriangle className="mr-1.5 size-4" />
                                        Agregar riesgo
                                    </Link>
                                </Button>
                            )}

                            {permissions.canUpdate && (
                                <Dialog
                                    open={linkPrOpen}
                                    onOpenChange={setLinkPrOpen}
                                >
                                    <DialogTrigger asChild>
                                        <Button
                                            variant="outline"
                                            disabled={
                                                availablePullRequests.length ===
                                                0
                                            }
                                            title={
                                                availablePullRequests.length ===
                                                0
                                                    ? 'No hay PRs disponibles sin vincular en este proyecto'
                                                    : undefined
                                            }
                                        >
                                            <Link2 className="mr-1.5 size-4" />
                                            Vincular PR
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>
                                                Vincular Pull Request a{' '}
                                                {requirement.code}
                                            </DialogTitle>
                                        </DialogHeader>
                                        <form
                                            onSubmit={handleLinkPr}
                                            className="space-y-4"
                                        >
                                            <div className="space-y-1.5">
                                                <Label>
                                                    Pull Request del proyecto *
                                                </Label>
                                                <Select
                                                    value={
                                                        linkPrForm.data
                                                            .pull_request_id
                                                    }
                                                    onValueChange={(v) =>
                                                        linkPrForm.setData(
                                                            'pull_request_id',
                                                            v,
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar PR" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {availablePullRequests.map(
                                                            (pr) => (
                                                                <SelectItem
                                                                    key={pr.id}
                                                                    value={String(
                                                                        pr.id,
                                                                    )}
                                                                >
                                                                    #{pr.number}{' '}
                                                                    — {pr.title}{' '}
                                                                    (
                                                                    {pr.repository_name ??
                                                                        pr.repository_full_name}
                                                                    )
                                                                </SelectItem>
                                                            ),
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <DialogFooter>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={() =>
                                                        setLinkPrOpen(false)
                                                    }
                                                >
                                                    Cancelar
                                                </Button>
                                                <Button
                                                    type="submit"
                                                    disabled={
                                                        linkPrForm.processing
                                                    }
                                                >
                                                    Vincular
                                                </Button>
                                            </DialogFooter>
                                        </form>
                                    </DialogContent>
                                </Dialog>
                            )}

                            {permissions.canClose &&
                                requirement.status !== 'closed' && (
                                    <Dialog
                                        open={closeOpen}
                                        onOpenChange={setCloseOpen}
                                    >
                                        <DialogTrigger asChild>
                                            <Button
                                                variant="outline"
                                                disabled={
                                                    requirement.progress < 100
                                                }
                                                title={
                                                    requirement.progress < 100
                                                        ? 'Requiere 100% de avance para cerrar'
                                                        : undefined
                                                }
                                            >
                                                <CheckCircle2 className="mr-1.5 size-4" />
                                                Cerrar
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>
                                                    Cerrar {requirement.code}
                                                </DialogTitle>
                                            </DialogHeader>
                                            <form
                                                onSubmit={handleClose}
                                                className="space-y-4"
                                            >
                                                <p className="text-sm text-muted-foreground">
                                                    El cierre conservará todo el
                                                    historial de avances,
                                                    evidencias y riesgos
                                                    registrados.
                                                </p>
                                                <div className="space-y-1.5">
                                                    <Label htmlFor="closure_notes">
                                                        Notas de cierre
                                                        (opcional)
                                                    </Label>
                                                    <textarea
                                                        id="closure_notes"
                                                        rows={3}
                                                        value={
                                                            closeForm.data
                                                                .closure_notes
                                                        }
                                                        onChange={(e) =>
                                                            closeForm.setData(
                                                                'closure_notes',
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                                                    />
                                                </div>
                                                <DialogFooter>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        onClick={() =>
                                                            setCloseOpen(false)
                                                        }
                                                    >
                                                        Cancelar
                                                    </Button>
                                                    <Button
                                                        type="submit"
                                                        disabled={
                                                            closeForm.processing
                                                        }
                                                    >
                                                        Confirmar cierre
                                                    </Button>
                                                </DialogFooter>
                                            </form>
                                        </DialogContent>
                                    </Dialog>
                                )}

                            {permissions.canReopen &&
                                requirement.status === 'closed' && (
                                    <Dialog
                                        open={reopenOpen}
                                        onOpenChange={setReopenOpen}
                                    >
                                        <DialogTrigger asChild>
                                            <Button variant="outline">
                                                <RotateCcw className="mr-1.5 size-4" />
                                                Reabrir
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>
                                                    Reabrir {requirement.code}
                                                </DialogTitle>
                                            </DialogHeader>
                                            <form
                                                onSubmit={handleReopen}
                                                className="space-y-4"
                                            >
                                                <div className="space-y-1.5">
                                                    <Label htmlFor="reopen_reason">
                                                        Motivo de reapertura *
                                                    </Label>
                                                    <textarea
                                                        id="reopen_reason"
                                                        rows={3}
                                                        required
                                                        value={
                                                            reopenForm.data
                                                                .reason
                                                        }
                                                        onChange={(e) =>
                                                            reopenForm.setData(
                                                                'reason',
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                                                    />
                                                </div>
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="space-y-1.5">
                                                        <Label>
                                                            Nuevo estado
                                                        </Label>
                                                        <Select
                                                            value={
                                                                reopenForm.data
                                                                    .new_status
                                                            }
                                                            onValueChange={(
                                                                v,
                                                            ) =>
                                                                reopenForm.setData(
                                                                    'new_status',
                                                                    v,
                                                                )
                                                            }
                                                        >
                                                            <SelectTrigger>
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="analysis">
                                                                    En análisis
                                                                </SelectItem>
                                                                <SelectItem value="in_progress">
                                                                    En
                                                                    desarrollo
                                                                </SelectItem>
                                                                <SelectItem value="in_review">
                                                                    En revisión
                                                                    / QA
                                                                </SelectItem>
                                                                <SelectItem value="validation">
                                                                    En
                                                                    validación
                                                                </SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <Label htmlFor="reopen_progress">
                                                            Avance (%)
                                                        </Label>
                                                        <Input
                                                            id="reopen_progress"
                                                            type="number"
                                                            min={0}
                                                            max={100}
                                                            value={
                                                                reopenForm.data
                                                                    .new_progress
                                                            }
                                                            onChange={(e) =>
                                                                reopenForm.setData(
                                                                    'new_progress',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                        />
                                                    </div>
                                                </div>
                                                <DialogFooter>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        onClick={() =>
                                                            setReopenOpen(false)
                                                        }
                                                    >
                                                        Cancelar
                                                    </Button>
                                                    <Button
                                                        type="submit"
                                                        disabled={
                                                            reopenForm.processing
                                                        }
                                                    >
                                                        Confirmar reapertura
                                                    </Button>
                                                </DialogFooter>
                                            </form>
                                        </DialogContent>
                                    </Dialog>
                                )}
                        </div>
                    }
                />

                <div className="grid gap-6 lg:grid-cols-12">
                    <Card className="rounded-xl border shadow-xs lg:col-span-8">
                        <CardHeader className="flex flex-col gap-3 border-b border-border/60 pb-4 sm:flex-row sm:items-center sm:justify-between">
                            <CardTitle className="text-base font-semibold text-foreground">
                                Línea de tiempo
                            </CardTitle>
                            <div className="flex flex-wrap gap-1.5">
                                {(
                                    [
                                        ['all', 'Toda la actividad'],
                                        ['update', 'Avances'],
                                        ['github', 'GitHub'],
                                        ['risk', 'Riesgos'],
                                    ] as const
                                ).map(([key, label]) => (
                                    <button
                                        key={key}
                                        type="button"
                                        onClick={() => setFilter(key)}
                                        className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                                            filter === key
                                                ? 'bg-primary text-primary-foreground'
                                                : 'bg-secondary text-foreground hover:bg-accent hover:text-primary'
                                        }`}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </CardHeader>

                        <CardContent className="p-5">
                            {events.length === 0 ? (
                                <p className="py-8 text-center text-sm text-muted-foreground">
                                    No hay eventos registrados para este filtro.
                                </p>
                            ) : (
                                <div className="relative space-y-5 before:absolute before:top-2 before:bottom-2 before:left-3 before:w-px before:bg-border">
                                    {events.map((event) => {
                                        if (event.kind === 'github') {
                                            return (
                                                <div
                                                    key={event.id}
                                                    className="relative pl-9"
                                                >
                                                    <span className="absolute top-1.5 left-1.5 flex size-3.5 items-center justify-center rounded-full border-2 border-card bg-[#6d28d9]" />
                                                    <div className="space-y-1.5 rounded-xl border border-border/80 bg-card p-4">
                                                        <div className="flex flex-wrap items-start justify-between gap-2">
                                                            <div>
                                                                <div className="flex items-center gap-2">
                                                                    <GitPullRequest className="size-4 text-[#6d28d9]" />
                                                                    <h3 className="text-sm font-semibold text-foreground">
                                                                        PR #
                                                                        {
                                                                            event
                                                                                .data
                                                                                .number
                                                                        }{' '}
                                                                        —{' '}
                                                                        {
                                                                            event
                                                                                .data
                                                                                .title
                                                                        }
                                                                    </h3>
                                                                </div>
                                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                                    GitHub ·{' '}
                                                                    {event.data
                                                                        .repository_full_name ??
                                                                        event
                                                                            .data
                                                                            .repository_name ??
                                                                        'Repositorio'}{' '}
                                                                    ·{' '}
                                                                    {formatDateTimeLima(
                                                                        event.date,
                                                                    )}
                                                                </p>
                                                            </div>
                                                            <GithubPrStateBadge
                                                                state={
                                                                    event.data
                                                                        .state
                                                                }
                                                                isDraft={
                                                                    event.data
                                                                        .is_draft
                                                                }
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        }

                                        if (event.kind === 'update') {
                                            return (
                                                <div
                                                    key={event.id}
                                                    className="relative pl-9"
                                                >
                                                    <span className="absolute top-1.5 left-1.5 flex size-3.5 items-center justify-center rounded-full border-2 border-card bg-primary" />
                                                    <div className="space-y-2.5 rounded-xl border border-border/80 bg-card p-4">
                                                        <div className="flex flex-wrap items-start justify-between gap-2">
                                                            <div>
                                                                <div className="flex items-center gap-2">
                                                                    <TrendingUp className="size-4 text-primary" />
                                                                    <h3 className="text-sm font-semibold text-foreground">
                                                                        {
                                                                            event
                                                                                .data
                                                                                .title
                                                                        }
                                                                    </h3>
                                                                </div>
                                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                                    {event.data
                                                                        .user
                                                                        ?.name ??
                                                                        'Sistema'}{' '}
                                                                    ·{' '}
                                                                    {formatDateTimeLima(
                                                                        event.date,
                                                                    )}
                                                                </p>
                                                            </div>
                                                            <div className="flex flex-wrap items-center gap-1.5">
                                                                <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-semibold text-primary tabular-nums">
                                                                    {
                                                                        event
                                                                            .data
                                                                            .previous_progress
                                                                    }
                                                                    % →{' '}
                                                                    {
                                                                        event
                                                                            .data
                                                                            .new_progress
                                                                    }
                                                                    %
                                                                </span>
                                                                <RequirementStatusBadge
                                                                    status={
                                                                        event
                                                                            .data
                                                                            .new_status
                                                                    }
                                                                />
                                                            </div>
                                                        </div>
                                                        <p className="text-sm leading-relaxed text-foreground">
                                                            {
                                                                event.data
                                                                    .description
                                                            }
                                                        </p>
                                                        {(
                                                            event.data
                                                                .evidences ?? []
                                                        ).length > 0 && (
                                                            <div className="space-y-1.5 border-t border-border/60 pt-2.5">
                                                                <p className="text-xs font-medium text-muted-foreground">
                                                                    Evidencias
                                                                    adjuntas (
                                                                    {
                                                                        event
                                                                            .data
                                                                            .evidences!
                                                                            .length
                                                                    }
                                                                    )
                                                                </p>
                                                                <div className="grid gap-2 sm:grid-cols-2">
                                                                    {event.data.evidences!.map(
                                                                        (
                                                                            ev,
                                                                        ) => (
                                                                            <a
                                                                                key={
                                                                                    ev.id
                                                                                }
                                                                                href={`/evidences/${ev.id}/download`}
                                                                                className="flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary/50 px-3 py-2 text-xs transition-colors hover:bg-accent/60"
                                                                            >
                                                                                <div className="flex min-w-0 items-center gap-2">
                                                                                    {renderEvidenceIcon(
                                                                                        ev,
                                                                                    )}
                                                                                    <div className="min-w-0">
                                                                                        <p className="truncate font-medium text-foreground">
                                                                                            {
                                                                                                ev.original_name
                                                                                            }
                                                                                        </p>
                                                                                        <p className="text-[11px] text-muted-foreground">
                                                                                            {formatFileSize(
                                                                                                ev.file_size,
                                                                                            )}
                                                                                        </p>
                                                                                    </div>
                                                                                </div>
                                                                                <Download className="size-3.5 shrink-0 text-primary" />
                                                                            </a>
                                                                        ),
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        }

                                        return (
                                            <div
                                                key={event.id}
                                                className="relative pl-9"
                                            >
                                                <span className="absolute top-1.5 left-1.5 flex size-3.5 items-center justify-center rounded-full border-2 border-card bg-[#92400e]" />
                                                <div className="space-y-2 rounded-xl border border-border/80 bg-card p-4">
                                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <AlertTriangle className="size-4 text-[#92400e]" />
                                                                <h3 className="text-sm font-semibold text-foreground">
                                                                    Riesgo:{' '}
                                                                    {
                                                                        event
                                                                            .data
                                                                            .title
                                                                    }
                                                                </h3>
                                                            </div>
                                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                                Reportado por{' '}
                                                                {event.data
                                                                    .reporter
                                                                    ?.name ??
                                                                    'Usuario'}{' '}
                                                                ·{' '}
                                                                {formatDateTimeLima(
                                                                    event.date,
                                                                )}
                                                            </p>
                                                        </div>
                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                            <RiskSeverityBadge
                                                                probability={
                                                                    event.data
                                                                        .probability
                                                                }
                                                                impact={
                                                                    event.data
                                                                        .impact
                                                                }
                                                            />
                                                            <RiskStatusBadge
                                                                status={
                                                                    event.data
                                                                        .status
                                                                }
                                                            />
                                                        </div>
                                                    </div>
                                                    <p className="text-sm text-foreground">
                                                        {event.data.description}
                                                    </p>
                                                    {event.data
                                                        .mitigation_plan && (
                                                        <p className="rounded-lg bg-secondary/60 px-3 py-2 text-xs text-foreground">
                                                            <strong>
                                                                Plan de
                                                                mitigación:
                                                            </strong>{' '}
                                                            {
                                                                event.data
                                                                    .mitigation_plan
                                                            }
                                                        </p>
                                                    )}
                                                    {permissions.canCreateRisk && (
                                                        <div className="flex items-center justify-end gap-2 pt-1">
                                                            <span className="text-xs text-muted-foreground">
                                                                Estado del
                                                                riesgo:
                                                            </span>
                                                            <Select
                                                                value={
                                                                    event.data
                                                                        .status
                                                                }
                                                                onValueChange={(
                                                                    v,
                                                                ) =>
                                                                    handleRiskStatusChange(
                                                                        event
                                                                            .data
                                                                            .id,
                                                                        v as RiskStatus,
                                                                    )
                                                                }
                                                            >
                                                                <SelectTrigger className="h-8 w-40 text-xs">
                                                                    <SelectValue />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="open">
                                                                        Abierto
                                                                    </SelectItem>
                                                                    <SelectItem value="monitoring">
                                                                        En
                                                                        seguimiento
                                                                    </SelectItem>
                                                                    <SelectItem value="mitigated">
                                                                        Mitigado
                                                                    </SelectItem>
                                                                    <SelectItem value="accepted">
                                                                        Aceptado
                                                                    </SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <div className="space-y-6 lg:col-span-4">
                        <Card className="rounded-xl border shadow-xs">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base font-semibold text-foreground">
                                    Estado actual
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <ProgressDisplay
                                    label="Avance funcional"
                                    value={requirement.progress}
                                />

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-lg border border-border/60 bg-secondary/40 p-3 text-center">
                                        <p className="text-lg font-semibold text-foreground tabular-nums">
                                            {technicalIntegration.total_prs > 0
                                                ? `${technicalIntegration.merged_prs}/${technicalIntegration.total_prs}`
                                                : 'Sin PR'}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            PRs fusionados
                                        </p>
                                    </div>
                                    <div className="rounded-lg border border-border/60 bg-secondary/40 p-3 text-center">
                                        <p className="text-lg font-semibold text-foreground tabular-nums">
                                            {openRisks.length}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Riesgos activos
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-2 border-t border-border/60 pt-3 text-xs">
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">
                                            Proyecto
                                        </span>
                                        <span className="font-medium text-foreground">
                                            {requirement.project?.code ?? '—'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">
                                            Responsable
                                        </span>
                                        <span className="font-medium text-foreground">
                                            {requirement.assignee?.name ??
                                                'Sin asignar'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">
                                            Solicitado por
                                        </span>
                                        <span className="font-medium text-foreground">
                                            {requirement.creator?.name ?? '—'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">
                                            Fecha de creación
                                        </span>
                                        <span className="font-medium text-foreground">
                                            {formatDateLima(
                                                requirement.created_at,
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">
                                            Fecha límite
                                        </span>
                                        <span className="font-medium text-foreground">
                                            {formatDateLima(
                                                requirement.due_date,
                                            )}
                                        </span>
                                    </div>
                                </div>

                                {requirement.acceptance_criteria && (
                                    <div className="space-y-1 border-t border-border/60 pt-3">
                                        <p className="text-xs font-medium text-muted-foreground">
                                            Criterios de aceptación
                                        </p>
                                        <p className="text-xs leading-relaxed text-foreground">
                                            {requirement.acceptance_criteria}
                                        </p>
                                    </div>
                                )}

                                {requirement.closed_at && (
                                    <div className="space-y-1 rounded-lg bg-[#dcfce7]/60 p-3 text-xs text-[#166534]">
                                        <p className="font-semibold">
                                            Cerrado el{' '}
                                            {formatDateTimeLima(
                                                requirement.closed_at,
                                            )}
                                        </p>
                                        {requirement.closure_notes && (
                                            <p>{requirement.closure_notes}</p>
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="rounded-xl border shadow-xs">
                            <CardHeader className="pb-3">
                                <CardTitle className="flex items-center justify-between text-base font-semibold text-foreground">
                                    <span>Pull Requests vinculados</span>
                                    <span className="text-xs font-normal text-muted-foreground">
                                        {technicalIntegration.label}
                                    </span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {pullRequests.length === 0 ? (
                                    <p className="text-xs text-muted-foreground">
                                        Sin PR vinculados todavía.
                                    </p>
                                ) : (
                                    <div className="space-y-2.5">
                                        {pullRequests.map((pr) => (
                                            <div
                                                key={pr.id}
                                                className="flex items-start justify-between gap-2 rounded-lg border border-border/60 bg-secondary/30 p-3"
                                            >
                                                <div className="min-w-0 flex-1 space-y-1">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="font-mono text-xs font-semibold text-primary">
                                                            PR #{pr.number}
                                                        </span>
                                                        {pr.html_url && (
                                                            <a
                                                                href={
                                                                    pr.html_url
                                                                }
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                aria-label="Abrir PR en GitHub"
                                                                className="text-muted-foreground hover:text-primary"
                                                            >
                                                                <ExternalLink className="size-3" />
                                                            </a>
                                                        )}
                                                    </div>
                                                    <p className="truncate text-xs font-medium text-foreground">
                                                        {pr.title}
                                                    </p>
                                                    <p className="text-[11px] text-muted-foreground">
                                                        {pr.repository_name ??
                                                            pr.repository_full_name}
                                                        {pr.link_source
                                                            ? ` · ${pr.link_source === 'manual' ? 'Manual' : 'Automático'}`
                                                            : ''}
                                                    </p>
                                                </div>
                                                <div className="flex flex-col items-end gap-1.5">
                                                    <GithubPrStateBadge
                                                        state={pr.state}
                                                        isDraft={pr.is_draft}
                                                    />
                                                    {permissions.canUpdate && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleUnlinkPr(
                                                                    pr.id,
                                                                )
                                                            }
                                                            className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-destructive"
                                                        >
                                                            <Unlink className="size-3" />
                                                            Desvincular
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}

RequirementShow.layout = {
    breadcrumbs: [
        { title: 'Requerimientos', href: '/requirements' },
        { title: 'Detalle', href: '#' },
    ],
};
