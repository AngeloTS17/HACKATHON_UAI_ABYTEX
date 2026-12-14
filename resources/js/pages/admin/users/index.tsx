import { Head, useForm } from '@inertiajs/react';
import { Plus, Users } from 'lucide-react';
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
import type { OrganizationSummary, Role, User } from '@/types/auth';
import type { Paginated } from '@/types/domain';

export default function AdminUsersIndex({
    users,
    organizations,
    roles,
    canCreate,
}: {
    users: Paginated<User>;
    organizations: OrganizationSummary[];
    roles: Role[];
    canCreate: boolean;
}) {
    const [open, setOpen] = useState(false);
    const form = useForm({
        organization_id: organizations[0] ? String(organizations[0].id) : '',
        name: '',
        email: '',
        password: '',
        role: roles[0]?.slug ?? 'developer',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.transform((data) => ({
            organization_id: Number(data.organization_id),
            name: data.name,
            email: data.email,
            password: data.password,
            roles: [data.role],
        }));
        form.post('/users', {
            onSuccess: () => {
                form.reset();
                setOpen(false);
            },
        });
    };

    return (
        <>
            <Head title="Usuarios" />
            <div className="space-y-6">
                <PageHeader
                    title="Usuarios"
                    description="Gestiona las cuentas de usuarios y sus roles globales."
                    actions={
                        canCreate ? (
                            <Dialog open={open} onOpenChange={setOpen}>
                                <DialogTrigger asChild>
                                    <Button>
                                        <Plus className="mr-1.5 size-4" />
                                        Nuevo usuario
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Nuevo usuario</DialogTitle>
                                    </DialogHeader>
                                    <form onSubmit={submit} className="space-y-4">
                                        <div className="space-y-1.5">
                                            <Label>Organización *</Label>
                                            <Select
                                                value={
                                                    form.data.organization_id
                                                }
                                                onValueChange={(v) =>
                                                    form.setData(
                                                        'organization_id',
                                                        v,
                                                    )
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {organizations.map((o) => (
                                                        <SelectItem
                                                            key={o.id}
                                                            value={String(o.id)}
                                                        >
                                                            {o.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label htmlFor="u-name">
                                                Nombre *
                                            </Label>
                                            <Input
                                                id="u-name"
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
                                        <div className="space-y-1.5">
                                            <Label htmlFor="u-email">
                                                Correo *
                                            </Label>
                                            <Input
                                                id="u-email"
                                                type="email"
                                                value={form.data.email}
                                                onChange={(e) =>
                                                    form.setData(
                                                        'email',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            {form.errors.email && (
                                                <p className="text-xs text-destructive">
                                                    {form.errors.email}
                                                </p>
                                            )}
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="space-y-1.5">
                                                <Label htmlFor="u-pass">
                                                    Contraseña *
                                                </Label>
                                                <Input
                                                    id="u-pass"
                                                    type="password"
                                                    value={form.data.password}
                                                    onChange={(e) =>
                                                        form.setData(
                                                            'password',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label>Rol *</Label>
                                                <Select
                                                    value={form.data.role}
                                                    onValueChange={(v) =>
                                                        form.setData('role', v)
                                                    }
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {roles.map((r) => (
                                                            <SelectItem
                                                                key={r.id}
                                                                value={r.slug}
                                                            >
                                                                {r.name}
                                                            </SelectItem>
                                                        ))}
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
                                                Crear usuario
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        ) : undefined
                    }
                />

                {users.data.length === 0 ? (
                    <EmptyState
                        icon={Users}
                        title="No hay usuarios visibles"
                        description="No se encontraron usuarios en tu ámbito organizacional."
                    />
                ) : (
                    <Card className="rounded-xl border shadow-xs">
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-border bg-secondary/60 text-xs font-medium text-muted-foreground">
                                            <th className="px-4 py-3">
                                                Usuario
                                            </th>
                                            <th className="px-4 py-3">
                                                Organización
                                            </th>
                                            <th className="px-4 py-3">Roles</th>
                                            <th className="px-4 py-3">Estado</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border/60">
                                        {users.data.map((u) => (
                                            <tr
                                                key={u.id}
                                                className="hover:bg-accent/40"
                                            >
                                                <td className="px-4 py-3">
                                                    <div className="font-medium text-foreground">
                                                        {u.name}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {u.email}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-xs text-foreground">
                                                    {u.organization?.name ??
                                                        '—'}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex flex-wrap gap-1">
                                                        {(u.roles ?? []).map(
                                                            (r) => (
                                                                <SemanticBadge
                                                                    key={r.id}
                                                                    label={
                                                                        r.name
                                                                    }
                                                                    variant="info"
                                                                />
                                                            ),
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <SemanticBadge
                                                        label={
                                                            u.is_active
                                                                ? 'Activo'
                                                                : 'Inactivo'
                                                        }
                                                        variant={
                                                            u.is_active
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

AdminUsersIndex.layout = {
    breadcrumbs: [
        { title: 'Administración', href: '/admin/users' },
        { title: 'Usuarios', href: '/admin/users' },
    ],
};
