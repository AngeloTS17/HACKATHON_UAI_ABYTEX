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

type ProjectCreateProps = {
    providers: OrganizationSummary[];
    clients: OrganizationSummary[];
};

export default function ProjectCreate({
    providers,
    clients,
}: ProjectCreateProps) {
    const form = useForm({
        name: '',
        code: '',
        description: '',
        provider_id: providers[0] ? String(providers[0].id) : '',
        client_id: clients[0] ? String(clients[0].id) : '',
        start_date: '',
        end_date: '',
        status: 'active',
        repository_url: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/projects');
    };

    return (
        <>
            <Head title="Nuevo proyecto" />
            <form onSubmit={submit} className="space-y-6">
                <PageHeader
                    title="Nuevo proyecto"
                    description="Configura la información general, organizaciones participantes y planificación del proyecto."
                />

                <div className="grid gap-6 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-7">
                        <Card className="rounded-xl border shadow-xs">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base font-semibold text-foreground">
                                    Información general
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4 sm:grid-cols-3">
                                    <div className="space-y-1.5 sm:col-span-2">
                                        <Label htmlFor="name">
                                            Nombre del proyecto *
                                        </Label>
                                        <Input
                                            id="name"
                                            value={form.data.name}
                                            onChange={(e) =>
                                                form.setData(
                                                    'name',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Ej. Back Office Smart System"
                                        />
                                        {form.errors.name && (
                                            <p className="text-xs text-destructive">
                                                {form.errors.name}
                                            </p>
                                        )}
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="code">
                                            Código del proyecto *
                                        </Label>
                                        <Input
                                            id="code"
                                            value={form.data.code}
                                            onChange={(e) =>
                                                form.setData(
                                                    'code',
                                                    e.target.value.toUpperCase(),
                                                )
                                            }
                                            placeholder="BOSS"
                                        />
                                        {form.errors.code && (
                                            <p className="text-xs text-destructive">
                                                {form.errors.code}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="description">
                                        Descripción (opcional)
                                    </Label>
                                    <textarea
                                        id="description"
                                        rows={4}
                                        value={form.data.description}
                                        onChange={(e) =>
                                            form.setData(
                                                'description',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Describe brevemente el objetivo y alcance del proyecto..."
                                        className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                                    />
                                    {form.errors.description && (
                                        <p className="text-xs text-destructive">
                                            {form.errors.description}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-xl border shadow-xs">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base font-semibold text-foreground">
                                    Organizaciones
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="provider_id">
                                        Empresa proveedora *
                                    </Label>
                                    <Select
                                        value={form.data.provider_id}
                                        onValueChange={(v) =>
                                            form.setData('provider_id', v)
                                        }
                                    >
                                        <SelectTrigger id="provider_id">
                                            <SelectValue placeholder="Seleccionar proveedor" />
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
                                    {form.errors.provider_id && (
                                        <p className="text-xs text-destructive">
                                            {form.errors.provider_id}
                                        </p>
                                    )}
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
                                            <SelectValue placeholder="Seleccionar cliente" />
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
                                    {form.errors.client_id && (
                                        <p className="text-xs text-destructive">
                                            {form.errors.client_id}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-6 lg:col-span-5">
                        <Card className="rounded-xl border shadow-xs">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base font-semibold text-foreground">
                                    Planificación
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="start_date">
                                            Fecha de inicio (opcional)
                                        </Label>
                                        <Input
                                            id="start_date"
                                            type="date"
                                            value={form.data.start_date}
                                            onChange={(e) =>
                                                form.setData(
                                                    'start_date',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="end_date">
                                            Fecha de fin (opcional)
                                        </Label>
                                        <Input
                                            id="end_date"
                                            type="date"
                                            value={form.data.end_date}
                                            onChange={(e) =>
                                                form.setData(
                                                    'end_date',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        {form.errors.end_date && (
                                            <p className="text-xs text-destructive">
                                                {form.errors.end_date}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="status">Estado *</Label>
                                    <Select
                                        value={form.data.status}
                                        onValueChange={(v) =>
                                            form.setData('status', v)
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
                            </CardContent>
                        </Card>

                        <Card className="rounded-xl border shadow-xs">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base font-semibold text-foreground">
                                    Referencia del repositorio (opcional)
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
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
                                        placeholder="https://github.com/waytech/boss"
                                    />
                                    {form.errors.repository_url && (
                                        <p className="text-xs text-destructive">
                                            {form.errors.repository_url}
                                        </p>
                                    )}
                                </div>
                                <p className="rounded-lg bg-accent/60 p-3 text-xs text-primary">
                                    Los repositorios sincronizados se vinculan
                                    desde Integraciones → GitHub después de
                                    crear el proyecto.
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
                    <Button variant="outline" asChild>
                        <Link href="/projects">Cancelar</Link>
                    </Button>
                    <Button type="submit" disabled={form.processing}>
                        {form.processing ? 'Creando...' : 'Crear proyecto'}
                    </Button>
                </div>
            </form>
        </>
    );
}

ProjectCreate.layout = {
    breadcrumbs: [
        { title: 'Proyectos', href: '/projects' },
        { title: 'Nuevo proyecto', href: '/projects/create' },
    ],
};
