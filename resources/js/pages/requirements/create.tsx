import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Lock } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
    EvidenceUploader,
    type PendingEvidence,
} from '@/components/shared/evidence-uploader';
import {
    FieldError,
    FormErrorSummary,
} from '@/components/shared/form-feedback';
import { ModuleHero } from '@/components/shared/module-hero';
import { ProgressDisplay } from '@/components/shared/progress-display';
import { RequirementStatusBadge } from '@/components/shared/status-badge';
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
import type { ProjectItem, RequirementCategoryItem } from '@/types/domain';

type RequirementCreateProps = {
    projects: ProjectItem[];
    categories: RequirementCategoryItem[];
    defaultProjectId: number | null;
};

export default function RequirementCreate({
    projects,
    categories,
    defaultProjectId,
}: RequirementCreateProps) {
    const [projectId, setProjectId] = useState(
        defaultProjectId ? String(defaultProjectId) : '',
    );
    const [categoryId, setCategoryId] = useState(
        categories[0] ? String(categories[0].id) : '',
    );
    const [priority, setPriority] = useState('medium');
    const [assignedTo, setAssignedTo] = useState('none');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [acceptanceCriteria, setAcceptanceCriteria] = useState('');
    const [estimatedHours, setEstimatedHours] = useState('');
    const [startDate, setStartDate] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [evidences, setEvidences] = useState<PendingEvidence[]>([]);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const selectedProject = useMemo(
        () => projects.find((p) => String(p.id) === projectId) ?? null,
        [projects, projectId],
    );

    const providerMembers = useMemo(() => {
        if (!selectedProject) {
            return [];
        }
        return (selectedProject.project_members ?? []).filter(
            (pm) => pm.user.organization_id === selectedProject.provider_id,
        );
    }, [selectedProject]);

    const handleProjectChange = (nextProjectId: string) => {
        setProjectId(nextProjectId);
        setAssignedTo('none');
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!projectId) {
            setErrors({ project_id: 'Debes seleccionar un proyecto.' });
            return;
        }

        const formData = new FormData();
        formData.append('category_id', categoryId);
        formData.append('title', title);
        formData.append('description', description);
        formData.append('priority', priority);
        if (assignedTo !== 'none') {
            formData.append('assigned_to', assignedTo);
        }
        if (acceptanceCriteria.trim()) {
            formData.append('acceptance_criteria', acceptanceCriteria);
        }
        if (estimatedHours.trim()) {
            formData.append('estimated_hours', estimatedHours);
        }
        if (startDate) {
            formData.append('start_date', startDate);
        }
        if (dueDate) {
            formData.append('due_date', dueDate);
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

        router.post(`/projects/${projectId}/requirements`, formData, {
            forceFormData: true,
            onError: (serverErrors) => {
                setErrors(serverErrors);
                setProcessing(false);
            },
            onFinish: () => setProcessing(false),
        });
    };

    const evidenceError = errors.evidences || errors['evidences.0'];

    return (
        <>
            <Head title="Nuevo requerimiento" />
            <form onSubmit={submit} className="space-y-6">
                <ModuleHero
                    title="Nuevo requerimiento"
                    description="Registra un nuevo requerimiento funcional o técnico. El servidor generará su código único y el avance inicial al 0%."
                    actions={
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="border-white/25 bg-white/10 text-white hover:border-white/40 hover:bg-white/18 hover:text-white focus-visible:outline-white"
                        >
                            <Link href="/requirements">
                                <ArrowLeft
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                <span>Volver a requerimientos</span>
                            </Link>
                        </Button>
                    }
                />

                <FormErrorSummary errors={errors} />

                <div className="grid gap-6 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-8">
                        <Card className="rounded-xl border border-border bg-card shadow-none">
                            <CardHeader className="border-b border-border-subtle pb-4">
                                <CardTitle className="text-base font-semibold text-ink">
                                    Información del requerimiento
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-5 pt-5">
                                <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
                                    <div className="min-w-0 space-y-1.5">
                                        <Label htmlFor="project_id">
                                            Proyecto *
                                        </Label>
                                        <Select
                                            value={projectId}
                                            onValueChange={handleProjectChange}
                                        >
                                            <SelectTrigger
                                                id="project_id"
                                                aria-invalid={Boolean(
                                                    errors.project_id,
                                                )}
                                                aria-describedby={
                                                    errors.project_id
                                                        ? 'project_id-error'
                                                        : undefined
                                                }
                                            >
                                                <SelectValue placeholder="Seleccionar proyecto" />
                                            </SelectTrigger>
                                            <SelectContent>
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
                                        <FieldError
                                            id="project_id-error"
                                            message={errors.project_id}
                                        />
                                    </div>
                                    <div className="min-w-0 space-y-1.5">
                                        <Label>Código generado</Label>
                                        <div className="flex h-9 items-center justify-between rounded-lg border border-border-subtle bg-surface-soft px-3 font-mono text-xs font-medium text-muted-foreground">
                                            <span className="truncate">
                                                {selectedProject
                                                    ? `${selectedProject.code}-REQ-###`
                                                    : 'Automático'}
                                            </span>
                                            <Lock
                                                className="size-3.5 shrink-0 text-muted-foreground"
                                                aria-hidden="true"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="title">
                                        Título del requerimiento *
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
                                                ? 'title-error'
                                                : undefined
                                        }
                                        placeholder="Ej. Mejorar el módulo de reclamos"
                                    />
                                    <FieldError
                                        id="title-error"
                                        message={errors.title}
                                    />
                                </div>

                                <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
                                    <div className="min-w-0 space-y-1.5">
                                        <Label htmlFor="description">
                                            Descripción *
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
                                                    ? 'description-error'
                                                    : undefined
                                            }
                                            placeholder="Describe el requerimiento, su objetivo y el valor esperado..."
                                        />
                                        <FieldError
                                            id="description-error"
                                            message={errors.description}
                                        />
                                    </div>
                                    <div className="min-w-0 space-y-1.5">
                                        <Label htmlFor="acceptance_criteria">
                                            Criterios de aceptación (opcional)
                                        </Label>
                                        <Textarea
                                            id="acceptance_criteria"
                                            rows={4}
                                            value={acceptanceCriteria}
                                            onChange={(e) =>
                                                setAcceptanceCriteria(
                                                    e.target.value,
                                                )
                                            }
                                            aria-invalid={Boolean(
                                                errors.acceptance_criteria,
                                            )}
                                            aria-describedby={
                                                errors.acceptance_criteria
                                                    ? 'acceptance-error'
                                                    : undefined
                                            }
                                            placeholder="Ej. Validar campos obligatorios, mostrar mensajes claros..."
                                        />
                                        <FieldError
                                            id="acceptance-error"
                                            message={errors.acceptance_criteria}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
                                    <div className="min-w-0 space-y-1.5">
                                        <Label htmlFor="category_id">
                                            Categoría *
                                        </Label>
                                        <Select
                                            value={categoryId}
                                            onValueChange={setCategoryId}
                                        >
                                            <SelectTrigger
                                                id="category_id"
                                                aria-invalid={Boolean(
                                                    errors.category_id,
                                                )}
                                                aria-describedby={
                                                    errors.category_id
                                                        ? 'category_id-error'
                                                        : undefined
                                                }
                                            >
                                                <SelectValue placeholder="Seleccionar" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {categories.map((cat) => (
                                                    <SelectItem
                                                        key={cat.id}
                                                        value={String(cat.id)}
                                                    >
                                                        {cat.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FieldError
                                            id="category_id-error"
                                            message={errors.category_id}
                                        />
                                    </div>

                                    <div className="min-w-0 space-y-1.5">
                                        <Label htmlFor="priority">
                                            Prioridad *
                                        </Label>
                                        <Select
                                            value={priority}
                                            onValueChange={setPriority}
                                        >
                                            <SelectTrigger
                                                id="priority"
                                                aria-invalid={Boolean(
                                                    errors.priority,
                                                )}
                                                aria-describedby={
                                                    errors.priority
                                                        ? 'priority-error'
                                                        : undefined
                                                }
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="low">
                                                    Baja
                                                </SelectItem>
                                                <SelectItem value="medium">
                                                    Media
                                                </SelectItem>
                                                <SelectItem value="high">
                                                    Alta
                                                </SelectItem>
                                                <SelectItem value="critical">
                                                    Crítica
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FieldError
                                            id="priority-error"
                                            message={errors.priority}
                                        />
                                    </div>

                                    <div className="min-w-0 space-y-1.5">
                                        <Label htmlFor="assigned_to">
                                            Responsable (opcional)
                                        </Label>
                                        <Select
                                            value={assignedTo}
                                            onValueChange={setAssignedTo}
                                        >
                                            <SelectTrigger
                                                id="assigned_to"
                                                aria-invalid={Boolean(
                                                    errors.assigned_to,
                                                )}
                                                aria-describedby={
                                                    errors.assigned_to
                                                        ? 'assigned_to-error'
                                                        : undefined
                                                }
                                            >
                                                <SelectValue placeholder="Sin asignar" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">
                                                    Sin asignar
                                                </SelectItem>
                                                {providerMembers.map((pm) => (
                                                    <SelectItem
                                                        key={pm.user.id}
                                                        value={String(
                                                            pm.user.id,
                                                        )}
                                                    >
                                                        {pm.user.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FieldError
                                            id="assigned_to-error"
                                            message={errors.assigned_to}
                                        />
                                    </div>

                                    <div className="min-w-0 space-y-1.5">
                                        <Label htmlFor="estimated_hours">
                                            Horas estimadas (opcional)
                                        </Label>
                                        <Input
                                            id="estimated_hours"
                                            type="number"
                                            min="0"
                                            step="0.5"
                                            value={estimatedHours}
                                            onChange={(e) =>
                                                setEstimatedHours(
                                                    e.target.value,
                                                )
                                            }
                                            aria-invalid={Boolean(
                                                errors.estimated_hours,
                                            )}
                                            aria-describedby={
                                                errors.estimated_hours
                                                    ? 'estimated_hours-error'
                                                    : undefined
                                            }
                                            placeholder="Ej. 16"
                                        />
                                        <FieldError
                                            id="estimated_hours-error"
                                            message={errors.estimated_hours}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
                                    <div className="min-w-0 space-y-1.5">
                                        <Label htmlFor="start_date">
                                            Fecha de inicio (opcional)
                                        </Label>
                                        <Input
                                            id="start_date"
                                            type="date"
                                            value={startDate}
                                            onChange={(e) =>
                                                setStartDate(e.target.value)
                                            }
                                            aria-invalid={Boolean(
                                                errors.start_date,
                                            )}
                                            aria-describedby={
                                                errors.start_date
                                                    ? 'start_date-error'
                                                    : undefined
                                            }
                                        />
                                        <FieldError
                                            id="start_date-error"
                                            message={errors.start_date}
                                        />
                                    </div>
                                    <div className="min-w-0 space-y-1.5">
                                        <Label htmlFor="due_date">
                                            Fecha límite (opcional)
                                        </Label>
                                        <Input
                                            id="due_date"
                                            type="date"
                                            value={dueDate}
                                            onChange={(e) =>
                                                setDueDate(e.target.value)
                                            }
                                            aria-invalid={Boolean(
                                                errors.due_date,
                                            )}
                                            aria-describedby={
                                                errors.due_date
                                                    ? 'due_date-error'
                                                    : undefined
                                            }
                                        />
                                        <FieldError
                                            id="due_date-error"
                                            message={errors.due_date}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-6 lg:sticky lg:top-20 lg:col-span-4 lg:self-start">
                        <Card className="rounded-xl border border-border bg-card shadow-none">
                            <CardHeader className="border-b border-border-subtle pb-3.5">
                                <CardTitle className="text-base font-semibold text-ink">
                                    Estado y avance inicial
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 pt-4">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Estado inicial
                                    </span>
                                    <RequirementStatusBadge status="pending" />
                                </div>
                                <ProgressDisplay
                                    label="Avance inicial"
                                    value={0}
                                />
                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    El estado y porcentaje iniciales son
                                    asignados automáticamente por el servidor.
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="rounded-xl border border-border bg-card shadow-none">
                            <CardHeader className="border-b border-border-subtle pb-3.5">
                                <CardTitle className="text-base font-semibold text-ink">
                                    Evidencias iniciales (opcional)
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-4">
                                <EvidenceUploader
                                    items={evidences}
                                    onChange={setEvidences}
                                    error={evidenceError}
                                />
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border-subtle pt-4">
                    <Button variant="outline" asChild>
                        <Link href="/requirements">Cancelar</Link>
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {processing ? 'Creando...' : 'Crear requerimiento'}
                    </Button>
                </div>
            </form>
        </>
    );
}

RequirementCreate.layout = {
    breadcrumbs: [
        { title: 'Requerimientos', href: '/requirements' },
        { title: 'Nuevo requerimiento', href: '/requirements/create' },
    ],
};
