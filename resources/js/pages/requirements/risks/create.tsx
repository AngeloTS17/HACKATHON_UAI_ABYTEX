import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import {
    FieldError,
    FormErrorSummary,
} from '@/components/shared/form-feedback';
import { ModuleHero } from '@/components/shared/module-hero';
import { RiskSeverityBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { getRiskSeverity } from '@/lib/domain';
import { cn } from '@/lib/utils';
import type { RequirementItem } from '@/types/domain';

type RiskCreateProps = {
    requirement: RequirementItem & {
        project?: {
            id: number;
            code: string;
            name: string;
            project_members?: { user: { id: number; name: string } }[];
        };
    };
};

export default function RiskCreate({ requirement }: RiskCreateProps) {
    const form = useForm({
        title: '',
        description: '',
        probability: '3',
        impact: '3',
        mitigation_plan: '',
        assigned_to: 'none',
        status: 'open',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.transform((data) => ({
            ...data,
            probability: Number(data.probability),
            impact: Number(data.impact),
            assigned_to:
                data.assigned_to === 'none' ? null : Number(data.assigned_to),
        }));
        form.post(`/requirements/${requirement.id}/risks`);
    };

    const members = requirement.project?.project_members ?? [];
    const selectedProbability = Number(form.data.probability);
    const selectedImpact = Number(form.data.impact);
    const severity = getRiskSeverity(selectedProbability, selectedImpact);

    return (
        <>
            <Head title={`Nuevo riesgo — ${requirement.code}`} />
            <form onSubmit={submit} className="space-y-6">
                <ModuleHero
                    title={`Registrar riesgo para ${requirement.code}`}
                    description="Documenta la probabilidad, impacto y plan de mitigación. Los riesgos se conservan incluso después del cierre."
                    badge={
                        <>
                            <span className="inline-flex items-center rounded-md border border-white/20 bg-white/12 px-2 py-0.5 font-mono text-xs font-semibold text-white">
                                {requirement.code}
                            </span>
                            <RiskSeverityBadge
                                probability={selectedProbability}
                                impact={selectedImpact}
                            />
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

                <FormErrorSummary errors={form.errors} />

                <div className="grid gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-8">
                        <Card className="rounded-xl border border-border bg-card shadow-none">
                            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
                                <CardTitle className="text-base font-semibold text-ink">
                                    Evaluación del riesgo
                                </CardTitle>
                                <RiskSeverityBadge
                                    probability={selectedProbability}
                                    impact={selectedImpact}
                                />
                            </CardHeader>
                            <CardContent className="space-y-5 pt-5">
                                <div className="space-y-1.5">
                                    <Label htmlFor="title">
                                        Título del riesgo *
                                    </Label>
                                    <Input
                                        id="title"
                                        value={form.data.title}
                                        onChange={(e) =>
                                            form.setData(
                                                'title',
                                                e.target.value,
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            form.errors.title,
                                        )}
                                        aria-describedby={
                                            form.errors.title
                                                ? 'risk-title-error'
                                                : undefined
                                        }
                                        placeholder="Ej. Dependencia de API externa"
                                    />
                                    <FieldError
                                        id="risk-title-error"
                                        message={form.errors.title}
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="description">
                                        Descripción *
                                    </Label>
                                    <Textarea
                                        id="description"
                                        rows={3}
                                        value={form.data.description}
                                        onChange={(e) =>
                                            form.setData(
                                                'description',
                                                e.target.value,
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            form.errors.description,
                                        )}
                                        aria-describedby={
                                            form.errors.description
                                                ? 'risk-description-error'
                                                : undefined
                                        }
                                    />
                                    <FieldError
                                        id="risk-description-error"
                                        message={form.errors.description}
                                    />
                                </div>

                                <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                                    <div className="min-w-0 space-y-1.5">
                                        <Label htmlFor="risk_probability">
                                            Probabilidad (1–5) *
                                        </Label>
                                        <Select
                                            value={form.data.probability}
                                            onValueChange={(v) =>
                                                form.setData('probability', v)
                                            }
                                        >
                                            <SelectTrigger
                                                id="risk_probability"
                                                aria-invalid={Boolean(
                                                    form.errors.probability,
                                                )}
                                                aria-describedby={
                                                    form.errors.probability
                                                        ? 'risk-probability-error'
                                                        : undefined
                                                }
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {['1', '2', '3', '4', '5'].map(
                                                    (n) => (
                                                        <SelectItem
                                                            key={n}
                                                            value={n}
                                                        >
                                                            {n}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                        <FieldError
                                            id="risk-probability-error"
                                            message={form.errors.probability}
                                        />
                                    </div>

                                    <div className="min-w-0 space-y-1.5">
                                        <Label htmlFor="risk_impact">
                                            Impacto (1–5) *
                                        </Label>
                                        <Select
                                            value={form.data.impact}
                                            onValueChange={(v) =>
                                                form.setData('impact', v)
                                            }
                                        >
                                            <SelectTrigger
                                                id="risk_impact"
                                                aria-invalid={Boolean(
                                                    form.errors.impact,
                                                )}
                                                aria-describedby={
                                                    form.errors.impact
                                                        ? 'risk-impact-error'
                                                        : undefined
                                                }
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {['1', '2', '3', '4', '5'].map(
                                                    (n) => (
                                                        <SelectItem
                                                            key={n}
                                                            value={n}
                                                        >
                                                            {n}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                        <FieldError
                                            id="risk-impact-error"
                                            message={form.errors.impact}
                                        />
                                    </div>

                                    <div className="min-w-0 space-y-1.5">
                                        <Label htmlFor="risk_status">
                                            Estado inicial *
                                        </Label>
                                        <Select
                                            value={form.data.status}
                                            onValueChange={(v) =>
                                                form.setData('status', v)
                                            }
                                        >
                                            <SelectTrigger
                                                id="risk_status"
                                                aria-invalid={Boolean(
                                                    form.errors.status,
                                                )}
                                                aria-describedby={
                                                    form.errors.status
                                                        ? 'risk-status-error'
                                                        : undefined
                                                }
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="open">
                                                    Abierto
                                                </SelectItem>
                                                <SelectItem value="monitoring">
                                                    En seguimiento
                                                </SelectItem>
                                                <SelectItem value="mitigated">
                                                    Mitigado
                                                </SelectItem>
                                                <SelectItem value="accepted">
                                                    Aceptado
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FieldError
                                            id="risk-status-error"
                                            message={form.errors.status}
                                        />
                                    </div>

                                    <div className="min-w-0 space-y-1.5">
                                        <Label htmlFor="risk_assigned_to">
                                            Responsable (opcional)
                                        </Label>
                                        <Select
                                            value={form.data.assigned_to}
                                            onValueChange={(v) =>
                                                form.setData('assigned_to', v)
                                            }
                                        >
                                            <SelectTrigger
                                                id="risk_assigned_to"
                                                aria-invalid={Boolean(
                                                    form.errors.assigned_to,
                                                )}
                                                aria-describedby={
                                                    form.errors.assigned_to
                                                        ? 'risk-assigned-error'
                                                        : undefined
                                                }
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">
                                                    Sin asignar
                                                </SelectItem>
                                                {members.map((m) => (
                                                    <SelectItem
                                                        key={m.user.id}
                                                        value={String(
                                                            m.user.id,
                                                        )}
                                                    >
                                                        {m.user.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FieldError
                                            id="risk-assigned-error"
                                            message={form.errors.assigned_to}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="mitigation_plan">
                                        Plan de mitigación (opcional)
                                    </Label>
                                    <Textarea
                                        id="mitigation_plan"
                                        rows={3}
                                        value={form.data.mitigation_plan}
                                        onChange={(e) =>
                                            form.setData(
                                                'mitigation_plan',
                                                e.target.value,
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            form.errors.mitigation_plan,
                                        )}
                                        aria-describedby={
                                            form.errors.mitigation_plan
                                                ? 'risk-mitigation-error'
                                                : undefined
                                        }
                                        placeholder="Acciones preventivas o de contingencia ante este riesgo..."
                                    />
                                    <FieldError
                                        id="risk-mitigation-error"
                                        message={form.errors.mitigation_plan}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <aside className="lg:sticky lg:top-20 lg:col-span-4 lg:self-start">
                        <Card className="gap-0 overflow-hidden rounded-xl border border-border bg-card py-0 shadow-none">
                            <CardHeader className="border-b border-border-subtle px-5 py-4">
                                <CardTitle className="text-base font-semibold text-ink">
                                    Posición en matriz
                                </CardTitle>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    Haz clic en una celda para ajustar
                                    probabilidad e impacto.
                                </p>
                            </CardHeader>
                            <CardContent className="space-y-4 p-5">
                                <div className="flex items-center justify-between rounded-lg border border-border-subtle bg-surface-soft px-3.5 py-2.5 text-xs">
                                    <span className="text-muted-foreground">
                                        Severidad calculada
                                    </span>
                                    <span className="font-semibold text-ink tabular-nums">
                                        {severity.label} ({severity.score}/25)
                                    </span>
                                </div>

                                <div className="grid grid-cols-5 gap-1.5">
                                    {[5, 4, 3, 2, 1].map((prob) =>
                                        [1, 2, 3, 4, 5].map((imp) => {
                                            const score = prob * imp;
                                            const isSelected =
                                                prob === selectedProbability &&
                                                imp === selectedImpact;
                                            const tone =
                                                score >= 17
                                                    ? 'bg-status-error-bg text-status-error-fg border-status-error-border'
                                                    : score >= 10
                                                      ? 'bg-status-warning-bg text-status-warning-fg border-status-warning-border'
                                                      : score >= 5
                                                        ? 'bg-status-info-bg text-status-info-fg border-status-info-border'
                                                        : 'bg-surface-soft text-muted-foreground border-border-subtle';

                                            return (
                                                <button
                                                    key={`${prob}x${imp}`}
                                                    type="button"
                                                    onClick={() => {
                                                        form.setData(
                                                            'probability',
                                                            String(prob),
                                                        );
                                                        form.setData(
                                                            'impact',
                                                            String(imp),
                                                        );
                                                    }}
                                                    aria-pressed={isSelected}
                                                    aria-label={`Seleccionar probabilidad ${prob} e impacto ${imp}, severidad ${score}`}
                                                    className={cn(
                                                        'flex h-9 items-center justify-center rounded-md border text-xs tabular-nums transition-[transform,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary',
                                                        tone,
                                                        isSelected
                                                            ? 'font-bold ring-2 ring-primary ring-offset-1'
                                                            : 'font-medium opacity-80 hover:opacity-100',
                                                    )}
                                                >
                                                    {score}
                                                </button>
                                            );
                                        }),
                                    )}
                                </div>
                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    Requerimiento:{' '}
                                    <span className="font-mono font-semibold text-primary">
                                        {requirement.code}
                                    </span>
                                </p>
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
                    <Button type="submit" disabled={form.processing}>
                        {form.processing ? 'Guardando...' : 'Registrar riesgo'}
                    </Button>
                </div>
            </form>
        </>
    );
}

RiskCreate.layout = {
    breadcrumbs: [
        { title: 'Requerimientos', href: '/requirements' },
        { title: 'Registrar riesgo', href: '#' },
    ],
};
