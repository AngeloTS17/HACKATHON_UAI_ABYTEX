import { Head, Link, useForm } from '@inertiajs/react';
import { PageHeader } from '@/components/shared/page-header';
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

    return (
        <>
            <Head title={`Nuevo riesgo — ${requirement.code}`} />
            <form onSubmit={submit} className="space-y-6">
                <PageHeader
                    title={`Registrar riesgo para ${requirement.code}`}
                    description="Documenta la probabilidad, impacto y plan de mitigación. Los riesgos se conservan incluso después del cierre."
                />

                <Card className="rounded-xl border shadow-xs">
                    <CardHeader className="flex flex-row items-center justify-between pb-3">
                        <CardTitle className="text-base font-semibold text-foreground">
                            Evaluación del riesgo
                        </CardTitle>
                        <RiskSeverityBadge
                            probability={Number(form.data.probability)}
                            impact={Number(form.data.impact)}
                        />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="title">Título del riesgo *</Label>
                            <Input
                                id="title"
                                value={form.data.title}
                                onChange={(e) =>
                                    form.setData('title', e.target.value)
                                }
                                placeholder="Ej. Dependencia de API externa"
                            />
                            {form.errors.title && (
                                <p className="text-xs text-destructive">
                                    {form.errors.title}
                                </p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="description">Descripción *</Label>
                            <textarea
                                id="description"
                                rows={3}
                                value={form.data.description}
                                onChange={(e) =>
                                    form.setData('description', e.target.value)
                                }
                                className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                            />
                            {form.errors.description && (
                                <p className="text-xs text-destructive">
                                    {form.errors.description}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-4">
                            <div className="space-y-1.5">
                                <Label>Probabilidad (1–5) *</Label>
                                <Select
                                    value={form.data.probability}
                                    onValueChange={(v) =>
                                        form.setData('probability', v)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {['1', '2', '3', '4', '5'].map((n) => (
                                            <SelectItem key={n} value={n}>
                                                {n}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Impacto (1–5) *</Label>
                                <Select
                                    value={form.data.impact}
                                    onValueChange={(v) =>
                                        form.setData('impact', v)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {['1', '2', '3', '4', '5'].map((n) => (
                                            <SelectItem key={n} value={n}>
                                                {n}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Estado inicial *</Label>
                                <Select
                                    value={form.data.status}
                                    onValueChange={(v) =>
                                        form.setData('status', v)
                                    }
                                >
                                    <SelectTrigger>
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
                            </div>
                            <div className="space-y-1.5">
                                <Label>Responsable (opcional)</Label>
                                <Select
                                    value={form.data.assigned_to}
                                    onValueChange={(v) =>
                                        form.setData('assigned_to', v)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">
                                            Sin asignar
                                        </SelectItem>
                                        {members.map((m) => (
                                            <SelectItem
                                                key={m.user.id}
                                                value={String(m.user.id)}
                                            >
                                                {m.user.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="mitigation_plan">
                                Plan de mitigación (opcional)
                            </Label>
                            <textarea
                                id="mitigation_plan"
                                rows={3}
                                value={form.data.mitigation_plan}
                                onChange={(e) =>
                                    form.setData(
                                        'mitigation_plan',
                                        e.target.value,
                                    )
                                }
                                className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                            />
                        </div>
                    </CardContent>
                </Card>

                <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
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
