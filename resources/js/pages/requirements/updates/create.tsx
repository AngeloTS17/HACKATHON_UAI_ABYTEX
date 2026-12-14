import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import {
    EvidenceUploader,
    type PendingEvidence,
} from '@/components/shared/evidence-uploader';
import {
    FieldError,
    FormErrorSummary,
} from '@/components/shared/form-feedback';
import { ModuleHero } from '@/components/shared/module-hero';
import { RequirementStatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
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
import { ALLOWED_NEXT_STATUSES, REQUIREMENT_STATUS_MAP } from '@/lib/domain';
import { cn } from '@/lib/utils';
import type { Auth } from '@/types';
import type { RequirementItem, RequirementStatus } from '@/types/domain';

type RequirementUpdateCreateProps = {
    requirement: RequirementItem;
};

const QUICK_PROGRESS_STEPS = [25, 50, 75, 100];

export default function RequirementUpdateCreate({
    requirement,
}: RequirementUpdateCreateProps) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const allowedStatuses = ALLOWED_NEXT_STATUSES[requirement.status] ?? [
        requirement.status,
    ];

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [newProgress, setNewProgress] = useState<number>(
        requirement.progress,
    );
    const [newStatus, setNewStatus] = useState<RequirementStatus>(
        allowedStatuses.includes(requirement.status)
            ? requirement.status
            : (allowedStatuses[0] ?? requirement.status),
    );
    const [hoursSpent, setHoursSpent] = useState('');
    const [commitHash, setCommitHash] = useState('');
    const [pullRequestUrl, setPullRequestUrl] = useState('');
    const [techOpen, setTechOpen] = useState(false);
    const [evidences, setEvidences] = useState<PendingEvidence[]>([]);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const delta = newProgress - requirement.progress;

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('new_progress', String(newProgress));
        formData.append('new_status', newStatus);
        if (hoursSpent.trim()) {
            formData.append('hours_spent', hoursSpent);
        }
        if (commitHash.trim()) {
            formData.append('commit_hash', commitHash);
        }
        if (pullRequestUrl.trim()) {
            formData.append('pull_request_url', pullRequestUrl);
        }

        evidences.forEach((item, index) => {
            formData.append(`evidences[${index}]`, item.file);
            formData.append(
                `evidence_descriptions[${index}]`,
                item.description,
            );
        });

        setProcessing(true);
        setErrors({});

        router.post(`/requirements/${requirement.id}/updates`, formData, {
            forceFormData: true,
            onError: (serverErrors) => {
                setErrors(serverErrors);
                setProcessing(false);
            },
            onFinish: () => setProcessing(false),
        });
    };

    const deltaTone =
        delta > 0
            ? 'border-status-success-border bg-status-success-bg text-status-success-fg'
            : delta < 0
              ? 'border-status-warning-border bg-status-warning-bg text-status-warning-fg'
              : 'border-border-subtle bg-surface-soft text-ink';

    const evidenceError = errors.evidences || errors['evidences.0'];

    return (
        <>
            <Head title={`Registrar avance — ${requirement.code}`} />
            <form onSubmit={submit} className="space-y-6">
                <ModuleHero
                    title="Registrar avance"
                    description={`${requirement.code} — ${requirement.title}. El historial anterior nunca se sobrescribe.`}
                    badge={
                        <>
                            <span className="inline-flex items-center rounded-md border border-white/20 bg-white/12 px-2 py-0.5 font-mono text-xs font-semibold text-white">
                                {requirement.code}
                            </span>
                            <RequirementStatusBadge
                                status={requirement.status}
                            />
                            <span className="inline-flex items-center rounded-md border border-white/20 bg-white/10 px-2 py-0.5 text-xs font-semibold text-[#67d5ec] tabular-nums">
                                Progreso actual: {requirement.progress}%
                            </span>
                        </>
                    }
                    actions={
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="border-white/25 bg-white/10 text-white hover:border-white/40 hover:bg-white/18 hover:text-white focus-visible:outline-white"
                        >
                            <Link href={`/requirements/${requirement.id}`}>
                                <ArrowLeft
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                <span>Volver al requerimiento</span>
                            </Link>
                        </Button>
                    }
                />

                <FormErrorSummary errors={errors} />

                <div className="grid gap-6 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-8">
                        <Card className="rounded-xl border border-border bg-card shadow-none">
                            <CardContent className="space-y-5 p-5">
                                <div className="space-y-1.5">
                                    <Label htmlFor="title">
                                        Título del avance *
                                    </Label>
                                    <Input
                                        id="title"
                                        value={title}
                                        onChange={(e) =>
                                            setTitle(e.target.value)
                                        }
                                        aria-invalid={Boolean(errors.title)}
                                        aria-describedby={
                                            errors.title
                                                ? 'update-title-error'
                                                : undefined
                                        }
                                        placeholder="Ej. Implementación de validaciones y pruebas"
                                    />
                                    <FieldError
                                        id="update-title-error"
                                        message={errors.title}
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="description">
                                        Descripción del avance *
                                    </Label>
                                    <Textarea
                                        id="description"
                                        rows={4}
                                        value={description}
                                        onChange={(e) =>
                                            setDescription(e.target.value)
                                        }
                                        aria-invalid={Boolean(
                                            errors.description,
                                        )}
                                        aria-describedby={
                                            errors.description
                                                ? 'update-description-error'
                                                : undefined
                                        }
                                        placeholder="Detalla las actividades realizadas, resultados y observaciones..."
                                    />
                                    <FieldError
                                        id="update-description-error"
                                        message={errors.description}
                                    />
                                </div>

                                <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-12">
                                    <div className="min-w-0 space-y-1.5 md:col-span-4">
                                        <Label>Progreso anterior</Label>
                                        <div className="flex h-9 items-center rounded-lg border border-border-subtle bg-surface-soft px-3 text-sm font-semibold text-muted-foreground tabular-nums">
                                            {requirement.progress}%
                                        </div>
                                    </div>
                                    <div className="min-w-0 space-y-2 md:col-span-8">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <Label htmlFor="new_progress">
                                                Nuevo progreso (0–100) *
                                            </Label>
                                            <div className="flex flex-wrap gap-1">
                                                {QUICK_PROGRESS_STEPS.map(
                                                    (step) => (
                                                        <button
                                                            key={step}
                                                            type="button"
                                                            onClick={() =>
                                                                setNewProgress(
                                                                    step,
                                                                )
                                                            }
                                                            className={cn(
                                                                'rounded-md border px-2 py-0.5 text-xs font-medium tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary',
                                                                newProgress ===
                                                                    step
                                                                    ? 'border-primary bg-primary text-primary-foreground'
                                                                    : 'border-border-subtle bg-surface-soft text-foreground hover:bg-surface-hover hover:text-primary',
                                                            )}
                                                        >
                                                            {step}%
                                                        </button>
                                                    ),
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-3">
                                            <input
                                                type="range"
                                                min={0}
                                                max={100}
                                                value={newProgress}
                                                aria-label="Control deslizante de nuevo progreso"
                                                onChange={(e) =>
                                                    setNewProgress(
                                                        Number(e.target.value),
                                                    )
                                                }
                                                className="h-2 min-w-36 flex-1 cursor-pointer accent-primary"
                                            />
                                            <div className="flex shrink-0 items-center gap-1.5">
                                                <Input
                                                    id="new_progress"
                                                    type="number"
                                                    min={0}
                                                    max={100}
                                                    value={newProgress}
                                                    aria-invalid={Boolean(
                                                        errors.new_progress,
                                                    )}
                                                    aria-describedby={
                                                        errors.new_progress
                                                            ? 'new_progress-error'
                                                            : undefined
                                                    }
                                                    onChange={(e) =>
                                                        setNewProgress(
                                                            Math.max(
                                                                0,
                                                                Math.min(
                                                                    100,
                                                                    Number(
                                                                        e.target
                                                                            .value,
                                                                    ),
                                                                ),
                                                            ),
                                                        )
                                                    }
                                                    className="h-9 w-20 text-right tabular-nums"
                                                />
                                                <span className="text-sm font-medium text-muted-foreground">
                                                    %
                                                </span>
                                            </div>
                                        </div>
                                        <FieldError
                                            id="new_progress-error"
                                            message={errors.new_progress}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
                                    <div className="min-w-0 space-y-1.5">
                                        <Label>Estado anterior</Label>
                                        <div className="flex h-9 items-center rounded-lg border border-border-subtle bg-surface-soft px-3">
                                            <RequirementStatusBadge
                                                status={requirement.status}
                                            />
                                        </div>
                                    </div>
                                    <div className="min-w-0 space-y-1.5">
                                        <Label htmlFor="new_status">
                                            Nuevo estado *
                                        </Label>
                                        <Select
                                            value={newStatus}
                                            onValueChange={(v) =>
                                                setNewStatus(
                                                    v as RequirementStatus,
                                                )
                                            }
                                        >
                                            <SelectTrigger
                                                id="new_status"
                                                aria-invalid={Boolean(
                                                    errors.new_status,
                                                )}
                                                aria-describedby={
                                                    errors.new_status
                                                        ? 'new_status-error'
                                                        : undefined
                                                }
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {allowedStatuses.map((st) => (
                                                    <SelectItem
                                                        key={st}
                                                        value={st}
                                                    >
                                                        {
                                                            REQUIREMENT_STATUS_MAP[
                                                                st
                                                            ].label
                                                        }
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FieldError
                                            id="new_status-error"
                                            message={errors.new_status}
                                        />
                                    </div>
                                    <div className="min-w-0 space-y-1.5 md:col-span-2">
                                        <Label htmlFor="hours_spent">
                                            Horas dedicadas (opcional)
                                        </Label>
                                        <Input
                                            id="hours_spent"
                                            type="number"
                                            min="0"
                                            step="0.5"
                                            value={hoursSpent}
                                            onChange={(e) =>
                                                setHoursSpent(e.target.value)
                                            }
                                            aria-invalid={Boolean(
                                                errors.hours_spent,
                                            )}
                                            aria-describedby={
                                                errors.hours_spent
                                                    ? 'hours_spent-error'
                                                    : undefined
                                            }
                                            placeholder="Ej. 4"
                                            className="sm:max-w-xs"
                                        />
                                        <FieldError
                                            id="hours_spent-error"
                                            message={errors.hours_spent}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2 pt-1">
                                    <Label>
                                        Evidencias multimedia (opcional)
                                    </Label>
                                    <EvidenceUploader
                                        items={evidences}
                                        onChange={setEvidences}
                                        error={evidenceError}
                                    />
                                </div>

                                <Collapsible
                                    open={techOpen}
                                    onOpenChange={setTechOpen}
                                    className="rounded-lg border border-border-subtle bg-surface-soft/50 p-3.5"
                                >
                                    <CollapsibleTrigger asChild>
                                        <button
                                            type="button"
                                            className="flex w-full items-center justify-between text-sm font-medium text-ink focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
                                        >
                                            <span>
                                                Referencias técnicas (opcional)
                                            </span>
                                            <ChevronDown
                                                aria-hidden="true"
                                                className={`size-4 text-muted-foreground transition-transform duration-150 ${techOpen ? 'rotate-180' : ''}`}
                                            />
                                        </button>
                                    </CollapsibleTrigger>
                                    <CollapsibleContent className="mt-3 grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
                                        <div className="min-w-0 space-y-1.5">
                                            <Label htmlFor="commit_hash">
                                                Commit hash
                                            </Label>
                                            <Input
                                                id="commit_hash"
                                                value={commitHash}
                                                onChange={(e) =>
                                                    setCommitHash(
                                                        e.target.value,
                                                    )
                                                }
                                                aria-invalid={Boolean(
                                                    errors.commit_hash,
                                                )}
                                                aria-describedby={
                                                    errors.commit_hash
                                                        ? 'commit_hash-error'
                                                        : undefined
                                                }
                                                placeholder="Ej. a1b2c3d"
                                            />
                                            <FieldError
                                                id="commit_hash-error"
                                                message={errors.commit_hash}
                                            />
                                        </div>
                                        <div className="min-w-0 space-y-1.5">
                                            <Label htmlFor="pull_request_url">
                                                URL de Pull Request
                                            </Label>
                                            <Input
                                                id="pull_request_url"
                                                type="url"
                                                value={pullRequestUrl}
                                                onChange={(e) =>
                                                    setPullRequestUrl(
                                                        e.target.value,
                                                    )
                                                }
                                                aria-invalid={Boolean(
                                                    errors.pull_request_url,
                                                )}
                                                aria-describedby={
                                                    errors.pull_request_url
                                                        ? 'pull_request_url-error'
                                                        : undefined
                                                }
                                                placeholder="https://github.com/..."
                                            />
                                            <FieldError
                                                id="pull_request_url-error"
                                                message={
                                                    errors.pull_request_url
                                                }
                                            />
                                        </div>
                                    </CollapsibleContent>
                                </Collapsible>
                            </CardContent>
                        </Card>
                    </div>

                    <aside className="lg:sticky lg:top-20 lg:col-span-4 lg:self-start">
                        <Card className="gap-0 overflow-hidden rounded-xl border border-border bg-card py-0 shadow-none">
                            <CardHeader className="border-b border-border-subtle px-5 py-4">
                                <CardTitle className="text-base font-semibold text-ink">
                                    Resumen del avance
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 p-5">
                                <div className="flex items-center justify-between gap-2.5">
                                    <div className="flex-1 rounded-lg border border-border-subtle bg-surface-soft p-3 text-center">
                                        <p className="text-2xl font-semibold text-ink tabular-nums">
                                            {requirement.progress}%
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Anterior
                                        </p>
                                    </div>
                                    <ArrowRight
                                        className="size-4 shrink-0 text-muted-foreground"
                                        aria-hidden="true"
                                    />
                                    <div
                                        className={cn(
                                            'flex-1 rounded-lg border p-3 text-center transition-colors duration-150',
                                            deltaTone,
                                        )}
                                    >
                                        <p className="text-2xl font-semibold tabular-nums">
                                            {newProgress}%
                                        </p>
                                        <p className="text-xs font-medium">
                                            Nuevo
                                        </p>
                                    </div>
                                </div>

                                <p className="text-center text-xs font-medium text-primary tabular-nums">
                                    {delta > 0
                                        ? `+${delta} puntos porcentuales`
                                        : delta < 0
                                          ? `${delta} puntos porcentuales (corrección)`
                                          : 'Sin cambio de porcentaje'}
                                </p>

                                <dl className="space-y-2.5 border-t border-border-subtle pt-4 text-xs">
                                    <div className="flex items-center justify-between gap-2">
                                        <dt className="text-muted-foreground">
                                            Estado anterior
                                        </dt>
                                        <dd>
                                            <RequirementStatusBadge
                                                status={requirement.status}
                                            />
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                        <dt className="text-muted-foreground">
                                            Nuevo estado
                                        </dt>
                                        <dd>
                                            <RequirementStatusBadge
                                                status={newStatus}
                                            />
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                        <dt className="text-muted-foreground">
                                            Autor del avance
                                        </dt>
                                        <dd className="font-medium text-ink">
                                            {auth.user.name}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                        <dt className="text-muted-foreground">
                                            Evidencias adjuntas
                                        </dt>
                                        <dd className="font-medium text-ink tabular-nums">
                                            {evidences.length}
                                        </dd>
                                    </div>
                                </dl>
                            </CardContent>
                        </Card>
                    </aside>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border-subtle pt-4">
                    <Button variant="outline" asChild>
                        <Link href={`/requirements/${requirement.id}`}>
                            Cancelar
                        </Link>
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {processing ? 'Registrando...' : 'Registrar avance'}
                    </Button>
                </div>
            </form>
        </>
    );
}

RequirementUpdateCreate.layout = {
    breadcrumbs: [
        { title: 'Requerimientos', href: '/requirements' },
        { title: 'Registrar avance', href: '#' },
    ],
};
