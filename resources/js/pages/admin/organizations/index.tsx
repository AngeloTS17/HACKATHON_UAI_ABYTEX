import { Head, useForm } from '@inertiajs/react';
import { Building2, Plus } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';
import { SemanticBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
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
                setOpen(false);
            },
        });
    };

    return (
        <>
            <Head title="Organizaciones" />
            <div className="space-y-6">
                <PageHeader
                    title="Organizaciones"
                    description="Empresas proveedoras y clientes registrados en la plataforma."
                    actions={
                        canCreate ? (
                            <Dialog open={open} onOpenChange={setOpen}>
                                <DialogTrigger asChild>
                                    <Button>
                                        <Plus className="mr-1.5 size-4" />
                                        Nueva organización
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>
                                            Nueva organización
                                        </DialogTitle>
                                    </DialogHeader>
                                    <form onSubmit={submit} className="space-y-4">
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
                                            />
                                            {form.errors.name && (
                                                <p className="text-xs text-destructive">
                                                    {form.errors.name}
                                                </p>
                                            )}
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="space-y-1.5">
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
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label>Tipo *</Label>
                                                <Select
                                                    value={form.data.type}
                                                    onValueChange={(v) =>
                                                        form.setData('type', v)
                                                    }
                                                >
                                                    <SelectTrigger>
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
                                                Crear
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        ) : undefined
                    }
                />

                {organizations.data.length === 0 ? (
                    <EmptyState
                        icon={Building2}
                        title="No hay organizaciones"
                        description="Registra empresas proveedoras o clientes para comenzar."
                    />
                ) : (
                    <Card className="rounded-xl border shadow-xs">
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-border bg-secondary/60 text-xs font-medium text-muted-foreground">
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
                                            <th className="px-4 py-3">Estado</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border/60">
                                        {organizations.data.map((org) => (
                                            <tr
                                                key={org.id}
                                                className="hover:bg-accent/40"
                                            >
                                                <td className="px-4 py-3 font-medium text-foreground">
                                                    {org.name}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-muted-foreground tabular-nums">
                                                    {org.tax_id ?? '—'}
                                                </td>
                                                <td className="px-4 py-3">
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
                                                <td className="px-4 py-3 text-right tabular-nums">
                                                    {org.users_count}
                                                </td>
                                                <td className="px-4 py-3 text-right tabular-nums">
                                                    {org.provided_projects_count +
                                                        org.client_projects_count}
                                                </td>
                                                <td className="px-4 py-3">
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
