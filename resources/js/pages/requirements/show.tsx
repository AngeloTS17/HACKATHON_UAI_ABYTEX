import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Download,
    FileText,
    Film,
    Image as ImageIcon,
    Plus,
    RotateCcw,
    TrendingUp,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useMemo, useState } from 'react';
import {
    FieldError,
    FormErrorSummary,
} from '@/components/shared/form-feedback';
import { ModuleHero } from '@/components/shared/module-hero';
import { ProgressDisplay } from '@/components/shared/progress-display';
import {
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
import { Textarea } from '@/components/ui/textarea';
import {
    formatDateLima,
    formatDateTimeLima,
    formatFileSize,
} from '@/lib/domain';
import { cn } from '@/lib/utils';
import type {
    EvidenceItem,
    RequirementItem,
    RequirementUpdateItem,
    RiskItem,
    RiskStatus,
} from '@/types/domain';

type RequirementShowProps = {
    requirement: RequirementItem;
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
      };

export default function RequirementShow({
    requirement,
    permissions,
}: RequirementShowProps) {
    const [filter, setFilter] = useState<'all' | 'update' | 'risk'>('all');
    const [closeOpen, setCloseOpen] = useState(false);
    const [reopenOpen, setReopenOpen] = useState(false);
    const reduceMotion = useReducedMotion() ?? false;

    const closeForm = useForm({
        closure_notes: '',
    });

    const reopenForm = useForm({
        reason: '',
        new_status: 'in_progress',
        new_progress: String(requirement.progress),
    });

    const updatesCount = requirement.updates?.length ?? 0;
    const risksCount = requirement.risks?.length ?? 0;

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

        return [...updateEvents, ...riskEvents]
            .filter((ev) => filter === 'all' || ev.kind === filter)
            .sort((a, b) => {
                const diff =
                    new Date(b.date).getTime() - new Date(a.date).getTime();
                return diff !== 0 ? diff : b.sortId - a.sortId;
            });
    }, [requirement.updates, requirement.risks, filter]);

    const openRisks = (requirement.risks ?? []).filter(
        (r) => r.status === 'open' || r.status === 'monitoring',
    );

    const handleClose = (e: React.FormEvent) => {
        e.preventDefault();
        closeForm.post(`/requirements/${requirement.id}/close`, {
            onSuccess: () => {
                closeForm.reset();
                closeForm.clearErrors();
                setCloseOpen(false);
            },
        });
    };

    const handleReopen = (e: React.FormEvent) => {
        e.preventDefault();
        reopenForm.post(`/requirements/${requirement.id}/reopen`, {
            onSuccess: () => {
                reopenForm.reset();
                reopenForm.clearErrors();
                setReopenOpen(false);
            },
        });
    };

    const handleRiskStatusChange = (riskId: number, status: RiskStatus) => {
        router.patch(`/risks/${riskId}`, { status }, { preserveScroll: true });
    };

    const renderEvidenceIcon = (ev: EvidenceItem) => {
        if (ev.type === 'image') {
            return (
                <ImageIcon className="size-4 text-primary" aria-hidden="true" />
            );
        }
        if (ev.type === 'video') {
            return <Film className="size-4 text-primary" aria-hidden="true" />;
        }
        return <FileText className="size-4 text-primary" aria-hidden="true" />;
    };

    const filterOptions = [
        {
            key: 'all' as const,
            label: 'Toda la actividad',
            count: updatesCount + risksCount,
        },
        { key: 'update' as const, label: 'Avances', count: updatesCount },
        { key: 'risk' as const, label: 'Riesgos', count: risksCount },
    ];

    const clampedProgress = Math.max(
        0,
        Math.min(100, Math.round(requirement.progress)),
    );

    return (
        <>
            <Head title={`${requirement.code} — ${requirement.title}`} />
            <div className="space-y-6">
                <ModuleHero
                    title={requirement.title}
                    description={requirement.description}
                    badge={
                        <>
                            <span className="inline-flex items-center rounded-md border border-white/20 bg-white/12 px-2 py-0.5 font-mono text-xs font-semibold text-white">
                                {requirement.code}
                            </span>
                            <RequirementStatusBadge
                                status={requirement.status}
                            />
                            <RequirementPriorityBadge
                                priority={requirement.priority}
                            />
                            {requirement.category && (
                                <Badge
                                    variant="outline"
                                    className="rounded-md border-white/20 bg-white/10 text-xs font-medium text-[#e0f2f7]"
                                >
                                    {requirement.category.name}
                                </Badge>
                            )}
                        </>
                    }
                    actions={
                        <>
                            {permissions.canRecordUpdate &&
                                requirement.status !== 'closed' && (
                                    <Button
                                        asChild
                                        size="sm"
                                        className="bg-white font-semibold text-[#074559] hover:bg-[#eaf2f5] focus-visible:outline-white"
                                    >
                                        <Link
                                            href={`/requirements/${requirement.id}/updates/create`}
                                        >
                                            <Plus
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                            <span>Registrar avance</span>
                                        </Link>
                                    </Button>
                                )}

                            {permissions.canCreateRisk && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    asChild
                                    className="border-white/25 bg-white/10 text-white hover:border-white/40 hover:bg-white/18 hover:text-white focus-visible:outline-white"
                                >
                                    <Link
                                        href={`/requirements/${requirement.id}/risks/create`}
                                    >
                                        <AlertTriangle
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        <span>Agregar riesgo</span>
                                    </Link>
                                </Button>
                            )}

                            {permissions.canClose &&
                                requirement.status !== 'closed' && (
                                    <Dialog
                                        open={closeOpen}
                                        onOpenChange={(nextOpen) => {
                                            setCloseOpen(nextOpen);
                                            if (!nextOpen) {
                                                closeForm.clearErrors();
                                            }
                                        }}
                                    >
                                        <DialogTrigger asChild>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                disabled={
                                                    requirement.progress < 100
                                                }
                                                title={
                                                    requirement.progress < 100
                                                        ? 'Requiere 100% de avance para cerrar'
                                                        : undefined
                                                }
                                                className="border-white/25 bg-white/10 text-white hover:border-white/40 hover:bg-white/18 hover:text-white focus-visible:outline-white disabled:opacity-45"
                                            >
                                                <CheckCircle2
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                                <span>Cerrar</span>
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle className="text-ink">
                                                    Cerrar {requirement.code}
                                                </DialogTitle>
                                                <DialogDescription>
                                                    El cierre conservará todo el
                                                    historial de avances,
                                                    evidencias y riesgos
                                                    registrados.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <form
                                                onSubmit={handleClose}
                                                className="space-y-4"
                                            >
                                                <FormErrorSummary
                                                    errors={closeForm.errors}
                                                />
                                                <div className="space-y-1.5">
                                                    <Label htmlFor="closure_notes">
                                                        Notas de cierre
                                                        (opcional)
                                                    </Label>
                                                    <Textarea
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
                                                        aria-invalid={Boolean(
                                                            closeForm.errors
                                                                .closure_notes,
                                                        )}
                                                        aria-describedby={
                                                            closeForm.errors
                                                                .closure_notes
                                                                ? 'closure_notes-error'
                                                                : undefined
                                                        }
                                                    />
                                                    <FieldError
                                                        id="closure_notes-error"
                                                        message={
                                                            closeForm.errors
                                                                .closure_notes
                                                        }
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
                                                        {closeForm.processing
                                                            ? 'Cerrando...'
                                                            : 'Confirmar cierre'}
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
                                        onOpenChange={(nextOpen) => {
                                            setReopenOpen(nextOpen);
                                            if (!nextOpen) {
                                                reopenForm.clearErrors();
                                            }
                                        }}
                                    >
                                        <DialogTrigger asChild>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="border-white/25 bg-white/10 text-white hover:border-white/40 hover:bg-white/18 hover:text-white focus-visible:outline-white"
                                            >
                                                <RotateCcw
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                                <span>Reabrir</span>
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle className="text-ink">
                                                    Reabrir {requirement.code}
                                                </DialogTitle>
                                                <DialogDescription>
                                                    Registra el motivo de
                                                    reapertura y define el nuevo
                                                    estado operativo.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <form
                                                onSubmit={handleReopen}
                                                className="space-y-4"
                                            >
                                                <FormErrorSummary
                                                    errors={reopenForm.errors}
                                                />
                                                <div className="space-y-1.5">
                                                    <Label htmlFor="reopen_reason">
                                                        Motivo de reapertura *
                                                    </Label>
                                                    <Textarea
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
                                                        aria-invalid={Boolean(
                                                            reopenForm.errors
                                                                .reason,
                                                        )}
                                                        aria-describedby={
                                                            reopenForm.errors
                                                                .reason
                                                                ? 'reopen_reason-error'
                                                                : undefined
                                                        }
                                                    />
                                                    <FieldError
                                                        id="reopen_reason-error"
                                                        message={
                                                            reopenForm.errors
                                                                .reason
                                                        }
                                                    />
                                                </div>
                                                <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                                                    <div className="min-w-0 space-y-1.5">
                                                        <Label htmlFor="reopen_status">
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
                                                            <SelectTrigger
                                                                id="reopen_status"
                                                                aria-invalid={Boolean(
                                                                    reopenForm
                                                                        .errors
                                                                        .new_status,
                                                                )}
                                                                aria-describedby={
                                                                    reopenForm
                                                                        .errors
                                                                        .new_status
                                                                        ? 'reopen_status-error'
                                                                        : undefined
                                                                }
                                                            >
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
                                                        <FieldError
                                                            id="reopen_status-error"
                                                            message={
                                                                reopenForm
                                                                    .errors
                                                                    .new_status
                                                            }
                                                        />
                                                    </div>
                                                    <div className="min-w-0 space-y-1.5">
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
                                                            aria-invalid={Boolean(
                                                                reopenForm
                                                                    .errors
                                                                    .new_progress,
                                                            )}
                                                            aria-describedby={
                                                                reopenForm
                                                                    .errors
                                                                    .new_progress
                                                                    ? 'reopen_progress-error'
                                                                    : undefined
                                                            }
                                                        />
                                                        <FieldError
                                                            id="reopen_progress-error"
                                                            message={
                                                                reopenForm
                                                                    .errors
                                                                    .new_progress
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
                                                        {reopenForm.processing
                                                            ? 'Reabriendo...'
                                                            : 'Confirmar reapertura'}
                                                    </Button>
                                                </DialogFooter>
                                            </form>
                                        </DialogContent>
                                    </Dialog>
                                )}
                        </>
                    }
                    aside={
                        <div className="flex flex-col items-center gap-4 sm:flex-row lg:justify-end">
                            <div
                                role="progressbar"
                                aria-label="Avance funcional del requerimiento"
                                aria-valuenow={clampedProgress}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                className="relative flex size-[108px] shrink-0 items-center justify-center"
                            >
                                <svg
                                    viewBox="0 0 108 108"
                                    className="size-[108px] -rotate-90"
                                    aria-hidden="true"
                                >
                                    <circle
                                        cx="54"
                                        cy="54"
                                        r="45"
                                        fill="none"
                                        stroke="rgba(255,255,255,0.16)"
                                        strokeWidth="9"
                                    />
                                    <motion.circle
                                        cx="54"
                                        cy="54"
                                        r="45"
                                        fill="none"
                                        stroke={
                                            clampedProgress === 100
                                                ? '#a7f3d0'
                                                : '#67d5ec'
                                        }
                                        strokeWidth="9"
                                        strokeLinecap="round"
                                        initial={
                                            reduceMotion
                                                ? false
                                                : { pathLength: 0 }
                                        }
                                        animate={{
                                            pathLength: clampedProgress / 100,
                                        }}
                                        transition={{
                                            duration: 0.65,
                                            ease: [0.22, 1, 0.36, 1],
                                        }}
                                    />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                    <span className="text-xl leading-none font-bold text-white tabular-nums">
                                        {clampedProgress}%
                                    </span>
                                    <span className="mt-1 text-[11px] font-medium text-[#cbe7f0]">
                                        Avance
                                    </span>
                                </div>
                            </div>

                            <div className="grid w-full flex-1 grid-cols-2 gap-3 sm:max-w-xs">
                                <div className="rounded-xl border border-white/15 bg-white/[0.08] p-3.5">
                                    <p className="text-xs font-medium text-[#cbe7f0]">
                                        Avances
                                    </p>
                                    <p className="mt-1.5 text-2xl leading-none font-semibold text-white tabular-nums">
                                        {updatesCount}
                                    </p>
                                </div>
                                <div className="rounded-xl border border-white/15 bg-white/[0.08] p-3.5">
                                    <p className="text-xs font-medium text-[#cbe7f0]">
                                        Riesgos activos
                                    </p>
                                    <p
                                        className={cn(
                                            'mt-1.5 text-2xl leading-none font-semibold tabular-nums',
                                            openRisks.length > 0
                                                ? 'text-[#fde68a]'
                                                : 'text-white',
                                        )}
                                    >
                                        {openRisks.length}
                                    </p>
                                </div>
                            </div>
                        </div>
                    }
                />

                <div className="grid gap-6 lg:grid-cols-12">
                    <Card className="gap-0 overflow-hidden rounded-xl border border-border bg-card py-0 shadow-none lg:col-span-8">
                        <CardHeader className="flex flex-col gap-3 border-b border-border-subtle bg-surface-soft/55 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <CardTitle className="text-base font-semibold text-ink">
                                    Línea de tiempo
                                </CardTitle>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    Historial cronológico inmutable de avances,
                                    evidencias y riesgos.
                                </p>
                            </div>
                            <div
                                role="group"
                                aria-label="Filtrar eventos de la línea de tiempo"
                                className="inline-flex flex-wrap gap-1 rounded-lg border border-border-subtle bg-card p-1"
                            >
                                {filterOptions.map((opt) => {
                                    const active = filter === opt.key;
                                    return (
                                        <button
                                            key={opt.key}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => setFilter(opt.key)}
                                            className={cn(
                                                'relative inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary',
                                                active
                                                    ? 'text-primary-foreground'
                                                    : 'text-foreground hover:bg-surface-hover hover:text-primary',
                                            )}
                                        >
                                            {active && (
                                                <motion.span
                                                    layoutId="req-timeline-filter-pill"
                                                    transition={{
                                                        type: 'spring',
                                                        duration: 0.3,
                                                        bounce: 0,
                                                    }}
                                                    aria-hidden="true"
                                                    className="absolute inset-0 rounded-md bg-primary"
                                                />
                                            )}
                                            <span className="relative z-10">
                                                {opt.label}
                                            </span>
                                            <span
                                                className={cn(
                                                    'relative z-10 tabular-nums',
                                                    active
                                                        ? 'text-primary-foreground/85'
                                                        : 'text-muted-foreground',
                                                )}
                                            >
                                                ({opt.count})
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </CardHeader>

                        <CardContent className="p-5">
                            {events.length === 0 ? (
                                <p className="py-10 text-center text-sm text-muted-foreground">
                                    No hay eventos registrados para este filtro.
                                </p>
                            ) : (
                                <div className="relative space-y-4 before:absolute before:top-3 before:bottom-3 before:left-3.5 before:w-px before:bg-border">
                                    {events.map((event) =>
                                        event.kind === 'update' ? (
                                            <article
                                                key={event.id}
                                                className="relative pl-10"
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className="absolute top-4 left-2 flex size-3.5 items-center justify-center rounded-full border-2 border-card bg-primary"
                                                />
                                                <div className="space-y-3 rounded-lg border border-border-subtle bg-surface-soft/45 p-4">
                                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex items-center gap-2">
                                                                <TrendingUp
                                                                    className="size-4 shrink-0 text-primary"
                                                                    aria-hidden="true"
                                                                />
                                                                <h3 className="text-sm font-semibold text-ink">
                                                                    {
                                                                        event
                                                                            .data
                                                                            .title
                                                                    }
                                                                </h3>
                                                            </div>
                                                            <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                                                                {event.data.user
                                                                    ?.name ??
                                                                    'Sistema'}{' '}
                                                                ·{' '}
                                                                {formatDateTimeLima(
                                                                    event.date,
                                                                )}
                                                            </p>
                                                        </div>
                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                            <span className="inline-flex items-center gap-1 rounded-md border border-status-info-border bg-status-info-bg px-2 py-0.5 text-xs font-semibold text-primary tabular-nums">
                                                                <span>
                                                                    {
                                                                        event
                                                                            .data
                                                                            .previous_progress
                                                                    }
                                                                    %
                                                                </span>
                                                                <ArrowRight
                                                                    className="size-3"
                                                                    aria-hidden="true"
                                                                />
                                                                <span>
                                                                    {
                                                                        event
                                                                            .data
                                                                            .new_progress
                                                                    }
                                                                    %
                                                                </span>
                                                            </span>
                                                            <RequirementStatusBadge
                                                                status={
                                                                    event.data
                                                                        .new_status
                                                                }
                                                            />
                                                        </div>
                                                    </div>
                                                    <p className="max-w-[68ch] text-sm leading-[1.55] text-foreground">
                                                        {event.data.description}
                                                    </p>
                                                    {(
                                                        event.data.evidences ??
                                                        []
                                                    ).length > 0 && (
                                                        <div className="space-y-2 border-t border-border-subtle pt-3">
                                                            <p className="text-xs font-medium text-muted-foreground tabular-nums">
                                                                Evidencias
                                                                adjuntas (
                                                                {
                                                                    event.data
                                                                        .evidences!
                                                                        .length
                                                                }
                                                                )
                                                            </p>
                                                            <div className="grid gap-2 sm:grid-cols-2">
                                                                {event.data.evidences!.map(
                                                                    (ev) => (
                                                                        <a
                                                                            key={
                                                                                ev.id
                                                                            }
                                                                            href={`/evidences/${ev.id}/download`}
                                                                            aria-label={`Descargar ${ev.original_name}`}
                                                                            className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs transition-colors duration-150 hover:border-primary/45 hover:bg-surface-hover/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                                                                        >
                                                                            <div className="flex min-w-0 items-center gap-2.5">
                                                                                <div className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border-subtle bg-surface-soft">
                                                                                    {renderEvidenceIcon(
                                                                                        ev,
                                                                                    )}
                                                                                </div>
                                                                                <div className="min-w-0">
                                                                                    <p
                                                                                        className="truncate font-medium text-ink"
                                                                                        title={
                                                                                            ev.original_name
                                                                                        }
                                                                                    >
                                                                                        {
                                                                                            ev.original_name
                                                                                        }
                                                                                    </p>
                                                                                    <p className="text-[11px] text-muted-foreground tabular-nums">
                                                                                        {formatFileSize(
                                                                                            ev.file_size,
                                                                                        )}
                                                                                        {ev.description
                                                                                            ? ` · ${ev.description}`
                                                                                            : ''}
                                                                                    </p>
                                                                                </div>
                                                                            </div>
                                                                            <Download
                                                                                className="size-3.5 shrink-0 text-primary"
                                                                                aria-hidden="true"
                                                                            />
                                                                        </a>
                                                                    ),
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </article>
                                        ) : (
                                            <article
                                                key={event.id}
                                                className="relative pl-10"
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className="absolute top-4 left-2 flex size-3.5 items-center justify-center rounded-full border-2 border-card bg-status-warning-fg"
                                                />
                                                <div className="space-y-3 rounded-lg border border-status-warning-border/80 bg-surface-soft/55 p-4">
                                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex items-center gap-2">
                                                                <AlertTriangle
                                                                    className="size-4 shrink-0 text-status-warning-fg"
                                                                    aria-hidden="true"
                                                                />
                                                                <h3 className="text-sm font-semibold text-ink">
                                                                    Riesgo:{' '}
                                                                    {
                                                                        event
                                                                            .data
                                                                            .title
                                                                    }
                                                                </h3>
                                                            </div>
                                                            <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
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
                                                    <p className="max-w-[68ch] text-sm leading-[1.55] text-foreground">
                                                        {event.data.description}
                                                    </p>
                                                    {event.data
                                                        .mitigation_plan && (
                                                        <div className="rounded-lg border border-border-subtle bg-card px-3 py-2 text-xs leading-relaxed text-foreground">
                                                            <strong className="font-semibold text-ink">
                                                                Plan de
                                                                mitigación:
                                                            </strong>{' '}
                                                            {
                                                                event.data
                                                                    .mitigation_plan
                                                            }
                                                        </div>
                                                    )}
                                                    {permissions.canCreateRisk && (
                                                        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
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
                                                                <SelectTrigger
                                                                    aria-label={`Cambiar estado del riesgo ${event.data.title}`}
                                                                    className="h-8 w-44 bg-card text-xs"
                                                                >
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
                                            </article>
                                        ),
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <aside className="space-y-6 lg:sticky lg:top-20 lg:col-span-4 lg:self-start">
                        <Card className="gap-0 overflow-hidden rounded-xl border border-border bg-card py-0 shadow-none">
                            <CardHeader className="border-b border-border-subtle px-5 py-4">
                                <CardTitle className="text-base font-semibold text-ink">
                                    Ficha técnica
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-5 p-5">
                                <ProgressDisplay
                                    label="Avance funcional"
                                    value={requirement.progress}
                                />

                                <dl className="space-y-2.5 border-t border-border-subtle pt-4 text-xs">
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted-foreground">
                                            Proyecto
                                        </dt>
                                        <dd className="font-mono font-medium text-primary">
                                            {requirement.project?.code ?? '—'}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted-foreground">
                                            Responsable
                                        </dt>
                                        <dd className="text-right font-medium text-ink">
                                            {requirement.assignee?.name ??
                                                'Sin asignar'}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted-foreground">
                                            Solicitado por
                                        </dt>
                                        <dd className="text-right font-medium text-ink">
                                            {requirement.creator?.name ?? '—'}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted-foreground">
                                            Fecha de creación
                                        </dt>
                                        <dd className="font-medium text-ink tabular-nums">
                                            {formatDateLima(
                                                requirement.created_at,
                                            )}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted-foreground">
                                            Fecha límite
                                        </dt>
                                        <dd className="font-medium text-ink tabular-nums">
                                            {formatDateLima(
                                                requirement.due_date,
                                            )}
                                        </dd>
                                    </div>
                                </dl>

                                {requirement.acceptance_criteria && (
                                    <div className="space-y-1.5 border-t border-border-subtle pt-4">
                                        <p className="text-xs font-medium text-muted-foreground">
                                            Criterios de aceptación
                                        </p>
                                        <p className="text-xs leading-relaxed text-foreground">
                                            {requirement.acceptance_criteria}
                                        </p>
                                    </div>
                                )}

                                {permissions.canClose &&
                                    requirement.status !== 'closed' &&
                                    requirement.progress < 100 && (
                                        <p className="rounded-lg border border-border-subtle bg-surface-soft px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                                            El cierre se habilita al alcanzar el
                                            100% de avance funcional.
                                        </p>
                                    )}

                                {requirement.closed_at && (
                                    <div className="space-y-1 rounded-lg border border-status-success-border bg-status-success-bg p-3 text-xs text-status-success-fg">
                                        <p className="font-semibold tabular-nums">
                                            Cerrado el{' '}
                                            {formatDateTimeLima(
                                                requirement.closed_at,
                                            )}
                                        </p>
                                        {requirement.closure_notes && (
                                            <p className="leading-relaxed">
                                                {requirement.closure_notes}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </aside>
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
