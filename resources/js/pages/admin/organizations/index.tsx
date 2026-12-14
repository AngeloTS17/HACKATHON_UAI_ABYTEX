import { Head, useForm } from '@inertiajs/react';
import { Briefcase, Building2, Plus, Users } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import {
    FieldError,
    FormErrorSummary,
} from '@/components/shared/form-feedback';
import { ModuleHero } from '@/components/shared/module-hero';
import { SemanticBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import type { OrganizationSummary } from '@/types/auth';
import type { Paginated } from '@/types/domain';

type OrgRow = OrganizationSummary & {
    users_count: number;
    provided_projects_count: number;
    client_projects_count: number;
};

export default function AdminOrganizationsIndex({
    organizations,
    canCreate,
}: {
    organizations: Paginated<OrgRow>;
    canCreate: boolean;
}) {
    const [open, setOpen] = useState(false);
    const form = useForm({
        name: '',
        tax_id: '',
        type: 'client',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/organizations', {
            onSuccess: () => {
                form.reset();
                form.clearErrors();
                setOpen(false);
            },
        });
    };

    const providersCount = organizations.data.filter(
        (o) => o.type === 'provider',
    ).length;
    const clientsCount = organizations.data.filter(
        (o) => o.type === 'client',
    ).length;

    return (
        <>
            <Head title="Organizaciones" />
            <div className="space-y-6">
                <ModuleHero
                    title="Organizaciones"
                    description="Empresas proveedoras y clientes autorizados para colaborar en proyectos dentro de AbyteX Trace."
                    actions={
                        canCreate ? (
                            <Dialog
                                open={open}
                                onOpenChange={(nextOpen) => {
                                    setOpen(nextOpen);
                                    if (!nextOpen) {
                                        form.clearErrors();
                                    }
                                }}
                            >
                                <DialogTrigger asChild>
                                    <Button
                                        size="sm"
                                        className="bg-white font-semibold text-[#074559] hover:bg-[#eaf2f5] focus-visible:outline-white"
                                    >
                                        <Plus
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        <span>Nueva organización</span>
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle className="text-ink">
                                            Nueva organización
                                        </DialogTitle>
                                        <DialogDescription>
                                            Registra una empresa proveedora o
                                            cliente para asignarla a proyectos y
                                            cuentas de usuario.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <form
                                        onSubmit={submit}
                                        className="space-y-4"
                                    >
                                        <FormErrorSummary
                                            errors={form.errors}
                                        />
                                        <div className="space-y-1.5">
                                            <Label htmlFor="org-name">
                                                Nombre *
                                            </Label>
                                            <Input
                                                id="org-name"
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
                                                        ? 'org-name-error'
                                                        : undefined
                                                }
                                                placeholder="Ej. IBR Perú S.A.C."
                                            />
                                            <FieldError
                                                id="org-name-error"
                                                message={form.errors.name}
                                            />
                                        </div>
                                        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                                            <div className="min-w-0 space-y-1.5">
                                                <Label htmlFor="org-tax">
                                                    RUC / Tax ID
                                                </Label>
                                                <Input
                                                    id="org-tax"
                                                    value={form.data.tax_id}
                                                    onChange={(e) =>
                                                        form.setData(
                                                            'tax_id',
                                                            e.target.value,
                                                        )
                                                    }
                                                    aria-invalid={Boolean(
                                                        form.errors.tax_id,
                                                    )}
                                                    aria-describedby={
                                                        form.errors.tax_id
                                                            ? 'org-tax-error'
                                                            : undefined
                                                    }
                                                    placeholder="Ej. 20123456789"
                                                />
                                                <FieldError
                                                    id="org-tax-error"
                                                    message={form.errors.tax_id}
                                                />
                                            </div>
                                            <div className="min-w-0 space-y-1.5">
                                                <Label htmlFor="org-type">
                                                    Tipo *
                                                </Label>
                                                <Select
                                                    value={form.data.type}
                                                    onValueChange={(v) =>
                                                        form.setData('type', v)
                                                    }
                                                >
                                                    <SelectTrigger
                                                        id="org-type"
                                                        aria-invalid={Boolean(
                                                            form.errors.type,
                                                        )}
                                                        aria-describedby={
                                                            form.errors.type
                                                                ? 'org-type-error'
                                                                : undefined
                                                        }
                                                    >
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="provider">
                                                            Proveedor
                                                        </SelectItem>
                                                        <SelectItem value="client">
                                                            Cliente
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FieldError
                                                    id="org-type-error"
                                                    message={form.errors.type}
                                                />
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => setOpen(false)}
                                            >
                                                Cancelar
                                            </Button>
                                            <Button
                                                type="submit"
                                                disabled={form.processing}
                                            >
                                                {form.processing
                                                    ? 'Creando...'
                                                    : 'Crear organización'}
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        ) : undefined
                    }
                    stats={[
                        {
                            label: 'Total registradas',
                            value: organizations.total,
                            subtext: `${organizations.data.length} en página`,
                            icon: Building2,
                        },
                        {
                            label: 'Proveedoras',
                            value: providersCount,
                            subtext: 'Equipos técnicos',
                            icon: Briefcase,
                        },
                        {
                            label: 'Clientes',
                            value: clientsCount,
                            subtext: 'Empresas cliente',
                            icon: Users,
                            tone: 'success',
                        },
                    ]}
                />

                {organizations.data.length === 0 ? (
                    <EmptyState
                        icon={Building2}
                        title="No hay organizaciones"
                        description="Registra empresas proveedoras o clientes para comenzar."
                    />
                ) : (
                    <Card className="overflow-hidden rounded-xl border border-border bg-card py-0 shadow-none">
                        <CardContent className="p-0">
                            <div
                                role="region"
                                aria-label="Listado de organizaciones"
                                tabIndex={0}
                                className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary"
                            >
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-border bg-surface-soft/55 text-xs font-medium text-muted-foreground">
                                            <th className="px-4 py-3">
                                                Nombre
                                            </th>
                                            <th className="px-4 py-3">RUC</th>
                                            <th className="px-4 py-3">Tipo</th>
                                            <th className="px-4 py-3 text-right">
                                                Usuarios
                                            </th>
                                            <th className="px-4 py-3 text-right">
                                                Proyectos
                                            </th>
                                            <th className="px-4 py-3">
                                                Estado
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border-subtle">
                                        {organizations.data.map((org) => (
                                            <tr
                                                key={org.id}
                                                className="transition-colors duration-150 hover:bg-surface-hover/55"
                                            >
                                                <td className="px-4 py-3.5 font-medium text-ink">
                                                    {org.name}
                                                </td>
                                                <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground tabular-nums">
                                                    {org.tax_id ?? '—'}
                                                </td>
                                                <td className="px-4 py-3.5 whitespace-nowrap">
                                                    <SemanticBadge
                                                        label={
                                                            org.type ===
                                                            'provider'
                                                                ? 'Proveedor'
                                                                : 'Cliente'
                                                        }
                                                        variant={
                                                            org.type ===
                                                            'provider'
                                                                ? 'info'
                                                                : 'neutral'
                                                        }
                                                    />
                                                </td>
                                                <td className="px-4 py-3.5 text-right font-medium text-ink tabular-nums">
                                                    {org.users_count}
                                                </td>
                                                <td className="px-4 py-3.5 text-right font-medium text-ink tabular-nums">
                                                    {org.provided_projects_count +
                                                        org.client_projects_count}
                                                </td>
                                                <td className="px-4 py-3.5 whitespace-nowrap">
                                                    <SemanticBadge
                                                        label={
                                                            org.is_active
                                                                ? 'Activa'
                                                                : 'Inactiva'
                                                        }
                                                        variant={
                                                            org.is_active
                                                                ? 'success'
                                                                : 'neutral'
                                                        }
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}

AdminOrganizationsIndex.layout = {
    breadcrumbs: [
        { title: 'Administración', href: '/admin/organizations' },
        { title: 'Organizaciones', href: '/admin/organizations' },
    ],
};
