import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Building2, CalendarDays, GitBranch } from 'lucide-react';
import {
    FieldError,
    FormErrorSummary,
} from '@/components/shared/form-feedback';
import { ModuleHero } from '@/components/shared/module-hero';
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
                <ModuleHero
                    title="Nuevo proyecto"
                    description="Configura la información general, organizaciones participantes y planificación inicial del proyecto."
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

                <div className="grid gap-6 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-7">
                        <Card className="rounded-xl border border-border bg-card shadow-none">
                            <CardHeader className="border-b border-border-subtle pb-4">
                                <CardTitle className="text-base font-semibold text-ink">
                                    Información general
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 pt-5">
                                <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
                                    <div className="min-w-0 space-y-1.5">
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
                                            aria-invalid={Boolean(
                                                form.errors.name,
                                            )}
                                            aria-describedby={
                                                form.errors.name
                                                    ? 'project-name-error'
                                                    : undefined
                                            }
                                            placeholder="Ej. Back Office Smart System"
                                        />
                                        <FieldError
                                            id="project-name-error"
                                            message={form.errors.name}
                                        />
                                    </div>
                                    <div className="min-w-0 space-y-1.5">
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
                                            aria-invalid={Boolean(
                                                form.errors.code,
                                            )}
                                            aria-describedby={
                                                form.errors.code
                                                    ? 'project-code-error'
                                                    : undefined
                                            }
                                            placeholder="BOSS"
                                            className="font-mono uppercase"
                                        />
                                        <FieldError
                                            id="project-code-error"
                                            message={form.errors.code}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="description">
                                        Descripción (opcional)
                                    </Label>
                                    <Textarea
                                        id="description"
                                        rows={4}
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
                                                ? 'project-description-error'
                                                : undefined
                                        }
                                        placeholder="Describe brevemente el objetivo y alcance del proyecto..."
                                    />
                                    <FieldError
                                        id="project-description-error"
                                        message={form.errors.description}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-xl border border-border bg-card shadow-none">
                            <CardHeader className="flex flex-row items-center gap-2 border-b border-border-subtle pb-4">
                                <Building2
                                    className="size-4 text-primary"
                                    aria-hidden="true"
                                />
                                <CardTitle className="text-base font-semibold text-ink">
                                    Organizaciones
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-1 items-start gap-4 pt-5 md:grid-cols-2">
                                <div className="min-w-0 space-y-1.5">
                                    <Label htmlFor="provider_id">
                                        Empresa proveedora *
                                    </Label>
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
                                                    ? 'project-provider-error'
                                                    : undefined
                                            }
                                        >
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
                                    <FieldError
                                        id="project-provider-error"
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
                                                    ? 'project-client-error'
                                                    : undefined
                                            }
                                        >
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
                                    <FieldError
                                        id="project-client-error"
                                        message={form.errors.client_id}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-6 lg:col-span-5">
                        <Card className="rounded-xl border border-border bg-card shadow-none">
                            <CardHeader className="flex flex-row items-center gap-2 border-b border-border-subtle pb-4">
                                <CalendarDays
                                    className="size-4 text-primary"
                                    aria-hidden="true"
                                />
                                <CardTitle className="text-base font-semibold text-ink">
                                    Planificación
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 pt-5">
                                <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                                    <div className="min-w-0 space-y-1.5">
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
                                            aria-invalid={Boolean(
                                                form.errors.start_date,
                                            )}
                                            aria-describedby={
                                                form.errors.start_date
                                                    ? 'project-start-date-error'
                                                    : undefined
                                            }
                                        />
                                        <FieldError
                                            id="project-start-date-error"
                                            message={form.errors.start_date}
                                        />
                                    </div>
                                    <div className="min-w-0 space-y-1.5">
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
                                            aria-invalid={Boolean(
                                                form.errors.end_date,
                                            )}
                                            aria-describedby={
                                                form.errors.end_date
                                                    ? 'project-end-date-error'
                                                    : undefined
                                            }
                                        />
                                        <FieldError
                                            id="project-end-date-error"
                                            message={form.errors.end_date}
                                        />
                                    </div>
                                </div>
                                <div className="min-w-0 space-y-1.5">
                                    <Label htmlFor="status">Estado *</Label>
                                    <Select
                                        value={form.data.status}
                                        onValueChange={(v) =>
                                            form.setData('status', v)
                                        }
                                    >
                                        <SelectTrigger
                                            id="status"
                                            aria-invalid={Boolean(
                                                form.errors.status,
                                            )}
                                            aria-describedby={
                                                form.errors.status
                                                    ? 'project-status-error'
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
                                        id="project-status-error"
                                        message={form.errors.status}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-xl border border-border bg-card shadow-none">
                            <CardHeader className="flex flex-row items-center gap-2 border-b border-border-subtle pb-4">
                                <GitBranch
                                    className="size-4 text-primary"
                                    aria-hidden="true"
                                />
                                <CardTitle className="text-base font-semibold text-ink">
                                    Referencia del repositorio (opcional)
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 pt-5">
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
                                        aria-invalid={Boolean(
                                            form.errors.repository_url,
                                        )}
                                        aria-describedby={
                                            form.errors.repository_url
                                                ? 'project-repo-error'
                                                : undefined
                                        }
                                        placeholder="https://github.com/waytech/boss"
                                    />
                                    <FieldError
                                        id="project-repo-error"
                                        message={form.errors.repository_url}
                                    />
                                </div>
                                <p className="rounded-lg border border-status-info-border bg-status-info-bg p-3 text-xs leading-relaxed text-primary">
                                    Los repositorios sincronizados se vinculan
                                    desde Integraciones → GitHub después de
                                    crear el proyecto.
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border-subtle pt-4">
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
