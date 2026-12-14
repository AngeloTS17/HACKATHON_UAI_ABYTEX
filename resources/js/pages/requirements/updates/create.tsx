import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import {
    EvidenceUploader,
    type PendingEvidence,
} from '@/components/shared/evidence-uploader';
import { PageHeader } from '@/components/shared/page-header';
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
import { ALLOWED_NEXT_STATUSES, REQUIREMENT_STATUS_MAP } from '@/lib/domain';
import type { Auth } from '@/types';
import type { RequirementItem, RequirementStatus } from '@/types/domain';

type RequirementUpdateCreateProps = {
    requirement: RequirementItem;
};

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
            formData.append(`evidence_descriptions[${index}]`, item.description);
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

    return (
        <>
            <Head title={`Registrar avance — ${requirement.code}`} />
            <form onSubmit={submit} className="space-y-6">
                <PageHeader
                    title="Registrar avance"
                    description="Registra el progreso, actividades realizadas y evidencias. El historial anterior nunca se sobrescribe."
                />

                <div className="grid gap-6 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-8">
                        <Card className="rounded-xl border shadow-xs">
                            <CardContent className="space-y-4 p-5">
                                <div className="rounded-lg border border-border/60 bg-accent/50 px-4 py-3">
                                    <p className="text-sm font-semibold text-primary">
                                        {requirement.code} | {requirement.title}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Proyecto:{' '}
                                        {requirement.project?.code ?? '—'} —{' '}
                                        {requirement.project?.name ?? ''}
                                    </p>
                                </div>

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
                                        placeholder="Ej. Implementación de validaciones y pruebas"
                                    />
                                    {errors.title && (
                                        <p className="text-xs text-destructive">
                                            {errors.title}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="description">
                                        Descripción del avance *
                                    </Label>
                                    <textarea
                                        id="description"
                                        rows={4}
                                        value={description}
                                        onChange={(e) =>
                                            setDescription(e.target.value)
                                        }
                                        placeholder="Detalla las actividades realizadas, resultados y observaciones..."
                                        className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                                    />
                                    {errors.description && (
                                        <p className="text-xs text-destructive">
                                            {errors.description}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-4 sm:grid-cols-12">
                                    <div className="space-y-1.5 sm:col-span-3">
                                        <Label>Progreso anterior</Label>
                                        <div className="flex h-9 items-center rounded-md border border-border bg-secondary px-3 text-sm font-medium text-muted-foreground tabular-nums">
                                            {requirement.progress}%
                                        </div>
                                    </div>
                                    <div className="space-y-1.5 sm:col-span-9">
                                        <Label htmlFor="new_progress">
                                            Nuevo progreso (0–100) *
                                        </Label>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="range"
                                                min={0}
                                                max={100}
                                                value={newProgress}
                                                onChange={(e) =>
                                                    setNewProgress(
                                                        Number(e.target.value),
                                                    )
                                                }
                                                className="h-2 flex-1 cursor-pointer accent-[#074559]"
                                            />
                                            <Input
                                                id="new_progress"
                                                type="number"
                                                min={0}
                                                max={100}
                                                value={newProgress}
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
                                        {errors.new_progress && (
                                            <p className="text-xs text-destructive">
                                                {errors.new_progress}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-3">
                                    <div className="space-y-1.5">
                                        <Label>Estado anterior</Label>
                                        <div className="flex h-9 items-center rounded-md border border-border bg-secondary px-3">
                                            <RequirementStatusBadge
                                                status={requirement.status}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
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
                                            <SelectTrigger id="new_status">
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
                                        {errors.new_status && (
                                            <p className="text-xs text-destructive">
                                                {errors.new_status}
                                            </p>
                                        )}
                                    </div>
                                    <div className="space-y-1.5">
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
                                            placeholder="Ej. 4"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5 pt-2">
                                    <Label>
                                        Evidencias multimedia (opcional)
                                    </Label>
                                    <EvidenceUploader
                                        items={evidences}
                                        onChange={setEvidences}
                                        error={
                                            errors.evidences ||
                                            errors['evidences.0']
                                        }
                                    />
                                </div>

                                <Collapsible
                                    open={techOpen}
                                    onOpenChange={setTechOpen}
                                    className="rounded-lg border border-border/80 p-3"
                                >
                                    <CollapsibleTrigger asChild>
                                        <button
                                            type="button"
                                            className="flex w-full items-center justify-between text-sm font-medium text-foreground"
                                        >
                                            <span>
                                                Referencias técnicas (opcional)
                                            </span>
                                            <ChevronDown
                                                className={`size-4 transition-transform ${techOpen ? 'rotate-180' : ''}`}
                                            />
                                        </button>
                                    </CollapsibleTrigger>
                                    <CollapsibleContent className="mt-3 grid gap-3 sm:grid-cols-2">
                                        <div className="space-y-1.5">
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
                                                placeholder="Ej. a1b2c3d"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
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
                                                placeholder="https://github.com/..."
                                            />
                                        </div>
                                    </CollapsibleContent>
                                </Collapsible>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="lg:col-span-4">
                        <Card className="rounded-xl border shadow-xs">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base font-semibold text-foreground">
                                    Resumen del avance
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex-1 rounded-lg bg-secondary p-3 text-center">
                                        <p className="text-2xl font-semibold text-foreground tabular-nums">
                                            {requirement.progress}%
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Anterior
                                        </p>
                                    </div>
                                    <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                                    <div className="flex-1 rounded-lg bg-[#dcfce7] p-3 text-center">
                                        <p className="text-2xl font-semibold text-[#166534] tabular-nums">
                                            {newProgress}%
                                        </p>
                                        <p className="text-xs text-[#166534]">
                                            Nuevo
                                        </p>
                                    </div>
                                </div>

                                <p className="text-center text-xs font-medium text-primary">
                                    {delta > 0
                                        ? `+${delta} puntos porcentuales`
                                        : delta < 0
                                          ? `${delta} puntos porcentuales (corrección)`
                                          : 'Sin cambio de porcentaje'}
                                </p>

                                <div className="space-y-2 border-t border-border/60 pt-3 text-xs">
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">
                                            Estado anterior
                                        </span>
                                        <RequirementStatusBadge
                                            status={requirement.status}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">
                                            Nuevo estado
                                        </span>
                                        <RequirementStatusBadge
                                            status={newStatus}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">
                                            Autor del avance
                                        </span>
                                        <span className="font-medium text-foreground">
                                            {auth.user.name}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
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
