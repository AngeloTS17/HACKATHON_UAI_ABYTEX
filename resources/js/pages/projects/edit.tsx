import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import {
    FieldError,
    FormErrorSummary,
} from '@/components/shared/form-feedback';
import { ModuleHero } from '@/components/shared/module-hero';
import { ProjectStatusBadge } from '@/components/shared/status-badge';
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
import type { OrganizationSummary } from '@/types/auth';
import type { ProjectItem } from '@/types/domain';

type ProjectEditProps = {
    project: ProjectItem;
    providers: OrganizationSummary[];
    clients: OrganizationSummary[];
};

export default function ProjectEdit({
    project,
    providers,
    clients,
}: ProjectEditProps) {
    const form = useForm({
        name: project.name,
        code: project.code,
        description: project.description ?? '',
        provider_id: String(project.provider_id),
        client_id: String(project.client_id),
        start_date: project.start_date ? project.start_date.slice(0, 10) : '',
        end_date: project.end_date ? project.end_date.slice(0, 10) : '',
        status: project.status,
        repository_url: project.repository_url ?? '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.patch(`/projects/${project.id}`);
    };

    return (
        <>
            <Head title={`Editar ${project.code}`} />
            <form onSubmit={submit} className="space-y-6">
                <ModuleHero
                    title={`Editar proyecto ${project.code}`}
                    description="Actualiza la información general, fechas, organizaciones participantes o estado del proyecto."
                    badge={
                        <>
                            <span className="inline-flex items-center rounded-md border border-white/20 bg-white/12 px-2 py-0.5 font-mono text-xs font-semibold text-white">
                                {project.code}
                            </span>
                            <ProjectStatusBadge status={project.status} />
                        </>
                    }
                    actions={
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="border-white/25 bg-white/10 text-white hover:border-white/40 hover:bg-white/18 hover:text-white focus-visible:outline-white"
                        >
                            <Link href="/projects">
                                <ArrowLeft
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                <span>Volver a proyectos</span>
                            </Link>
                        </Button>
                    }
                />

                <FormErrorSummary errors={form.errors} />

                <Card className="rounded-xl border border-border bg-card shadow-none">
                    <CardHeader className="border-b border-border-subtle pb-4">
                        <CardTitle className="text-base font-semibold text-ink">
                            Datos del proyecto
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 items-start gap-5 pt-5 md:grid-cols-2">
                        <div className="min-w-0 space-y-1.5">
                            <Label htmlFor="name">Nombre *</Label>
                            <Input
                                id="name"
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                                aria-invalid={Boolean(form.errors.name)}
                                aria-describedby={
                                    form.errors.name
                                        ? 'edit-name-error'
                                        : undefined
                                }
                            />
                            <FieldError
                                id="edit-name-error"
                                message={form.errors.name}
                            />
                        </div>

                        <div className="min-w-0 space-y-1.5">
                            <Label htmlFor="code">Código *</Label>
                            <Input
                                id="code"
                                value={form.data.code}
                                onChange={(e) =>
                                    form.setData(
                                        'code',
                                        e.target.value.toUpperCase(),
                                    )
                                }
                                aria-invalid={Boolean(form.errors.code)}
                                aria-describedby={
                                    form.errors.code
                                        ? 'edit-code-error'
                                        : undefined
                                }
                                className="font-mono uppercase"
                            />
                            <FieldError
                                id="edit-code-error"
                                message={form.errors.code}
                            />
                        </div>

                        <div className="min-w-0 space-y-1.5">
                            <Label htmlFor="provider_id">Proveedor *</Label>
                            <Select
                                value={form.data.provider_id}
                                onValueChange={(v) =>
                                    form.setData('provider_id', v)
                                }
                            >
                                <SelectTrigger
                                    id="provider_id"
                                    aria-invalid={Boolean(
                                        form.errors.provider_id,
                                    )}
                                    aria-describedby={
                                        form.errors.provider_id
                                            ? 'edit-provider-error'
                                            : undefined
                                    }
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {providers.map((org) => (
                                        <SelectItem
                                            key={org.id}
                                            value={String(org.id)}
                                        >
                                            {org.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FieldError
                                id="edit-provider-error"
                                message={form.errors.provider_id}
                            />
                        </div>

                        <div className="min-w-0 space-y-1.5">
                            <Label htmlFor="client_id">Cliente *</Label>
                            <Select
                                value={form.data.client_id}
                                onValueChange={(v) =>
                                    form.setData('client_id', v)
                                }
                            >
                                <SelectTrigger
                                    id="client_id"
                                    aria-invalid={Boolean(
                                        form.errors.client_id,
                                    )}
                                    aria-describedby={
                                        form.errors.client_id
                                            ? 'edit-client-error'
                                            : undefined
                                    }
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {clients.map((org) => (
                                        <SelectItem
                                            key={org.id}
                                            value={String(org.id)}
                                        >
                                            {org.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FieldError
                                id="edit-client-error"
                                message={form.errors.client_id}
                            />
                        </div>

                        <div className="min-w-0 space-y-1.5">
                            <Label htmlFor="start_date">Fecha de inicio</Label>
                            <Input
                                id="start_date"
                                type="date"
                                value={form.data.start_date}
                                onChange={(e) =>
                                    form.setData('start_date', e.target.value)
                                }
                                aria-invalid={Boolean(form.errors.start_date)}
                                aria-describedby={
                                    form.errors.start_date
                                        ? 'edit-start-date-error'
                                        : undefined
                                }
                            />
                            <FieldError
                                id="edit-start-date-error"
                                message={form.errors.start_date}
                            />
                        </div>

                        <div className="min-w-0 space-y-1.5">
                            <Label htmlFor="end_date">Fecha de fin</Label>
                            <Input
                                id="end_date"
                                type="date"
                                value={form.data.end_date}
                                onChange={(e) =>
                                    form.setData('end_date', e.target.value)
                                }
                                aria-invalid={Boolean(form.errors.end_date)}
                                aria-describedby={
                                    form.errors.end_date
                                        ? 'edit-end-date-error'
                                        : undefined
                                }
                            />
                            <FieldError
                                id="edit-end-date-error"
                                message={form.errors.end_date}
                            />
                        </div>

                        <div className="min-w-0 space-y-1.5">
                            <Label htmlFor="status">Estado *</Label>
                            <Select
                                value={form.data.status}
                                onValueChange={(v) =>
                                    form.setData(
                                        'status',
                                        v as ProjectItem['status'],
                                    )
                                }
                            >
                                <SelectTrigger
                                    id="status"
                                    aria-invalid={Boolean(form.errors.status)}
                                    aria-describedby={
                                        form.errors.status
                                            ? 'edit-status-error'
                                            : undefined
                                    }
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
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
                            <FieldError
                                id="edit-status-error"
                                message={form.errors.status}
                            />
                        </div>

                        <div className="min-w-0 space-y-1.5">
                            <Label htmlFor="repository_url">
                                URL de referencia
                            </Label>
                            <Input
                                id="repository_url"
                                type="url"
                                value={form.data.repository_url}
                                onChange={(e) =>
                                    form.setData(
                                        'repository_url',
                                        e.target.value,
                                    )
                                }
                                aria-invalid={Boolean(
                                    form.errors.repository_url,
                                )}
                                aria-describedby={
                                    form.errors.repository_url
                                        ? 'edit-repo-error'
                                        : undefined
                                }
                            />
                            <FieldError
                                id="edit-repo-error"
                                message={form.errors.repository_url}
                            />
                        </div>

                        <div className="min-w-0 space-y-1.5 md:col-span-2">
                            <Label htmlFor="description">Descripción</Label>
                            <Textarea
                                id="description"
                                rows={3}
                                value={form.data.description}
                                onChange={(e) =>
                                    form.setData('description', e.target.value)
                                }
                                aria-invalid={Boolean(form.errors.description)}
                                aria-describedby={
                                    form.errors.description
                                        ? 'edit-description-error'
                                        : undefined
                                }
                            />
                            <FieldError
                                id="edit-description-error"
                                message={form.errors.description}
                            />
                        </div>
                    </CardContent>
                </Card>

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border-subtle pt-4">
                    <Button variant="outline" asChild>
                        <Link href="/projects">Cancelar</Link>
                    </Button>
                    <Button type="submit" disabled={form.processing}>
                        {form.processing ? 'Guardando...' : 'Guardar cambios'}
                    </Button>
                </div>
            </form>
        </>
    );
}

ProjectEdit.layout = {
    breadcrumbs: [
        { title: 'Proyectos', href: '/projects' },
        { title: 'Editar proyecto', href: '#' },
    ],
};
