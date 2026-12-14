import { Head, Link, useForm } from '@inertiajs/react';
import { PageHeader } from '@/components/shared/page-header';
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
                <PageHeader
                    title={`Editar proyecto ${project.code}`}
                    description="Actualiza la información general, fechas o estado del proyecto."
                />

                <Card className="rounded-xl border shadow-xs">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base font-semibold text-foreground">
                            Datos del proyecto
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="name">Nombre *</Label>
                            <Input
                                id="name"
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                            />
                            {form.errors.name && (
                                <p className="text-xs text-destructive">
                                    {form.errors.name}
                                </p>
                            )}
                        </div>
                        <div className="space-y-1.5">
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
                            />
                            {form.errors.code && (
                                <p className="text-xs text-destructive">
                                    {form.errors.code}
                                </p>
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="provider_id">Proveedor *</Label>
                            <Select
                                value={form.data.provider_id}
                                onValueChange={(v) =>
                                    form.setData('provider_id', v)
                                }
                            >
                                <SelectTrigger id="provider_id">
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
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="client_id">Cliente *</Label>
                            <Select
                                value={form.data.client_id}
                                onValueChange={(v) =>
                                    form.setData('client_id', v)
                                }
                            >
                                <SelectTrigger id="client_id">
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
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="start_date">Fecha de inicio</Label>
                            <Input
                                id="start_date"
                                type="date"
                                value={form.data.start_date}
                                onChange={(e) =>
                                    form.setData('start_date', e.target.value)
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="end_date">Fecha de fin</Label>
                            <Input
                                id="end_date"
                                type="date"
                                value={form.data.end_date}
                                onChange={(e) =>
                                    form.setData('end_date', e.target.value)
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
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
                                <SelectTrigger id="status">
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
                        </div>
                        <div className="space-y-1.5">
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
                            />
                        </div>
                        <div className="space-y-1.5 sm:col-span-2">
                            <Label htmlFor="description">Descripción</Label>
                            <textarea
                                id="description"
                                rows={3}
                                value={form.data.description}
                                onChange={(e) =>
                                    form.setData('description', e.target.value)
                                }
                                className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                            />
                        </div>
                    </CardContent>
                </Card>

                <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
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
