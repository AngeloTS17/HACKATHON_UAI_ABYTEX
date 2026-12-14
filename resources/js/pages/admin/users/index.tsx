import { Head, useForm } from '@inertiajs/react';
import { Building2, Plus, UserCheck, Users } from 'lucide-react';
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
import type { OrganizationSummary, Role, User } from '@/types/auth';
import type { Paginated } from '@/types/domain';

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/);
    if (parts.length <= 1) {
        return name.slice(0, 2).toUpperCase();
    }
    return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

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
                form.clearErrors();
                setOpen(false);
            },
        });
    };

    const formErrors = form.errors as Record<string, string | undefined>;
    const roleError = formErrors.roles ?? formErrors.role;
    const activeCount = users.data.filter((u) => u.is_active).length;

    return (
        <>
            <Head title="Usuarios" />
            <div className="space-y-6">
                <ModuleHero
                    title="Usuarios"
                    description="Gestiona las cuentas de usuarios, su pertenencia organizacional y sus roles globales."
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
                                        <span>Nuevo usuario</span>
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle className="text-ink">
                                            Nuevo usuario
                                        </DialogTitle>
                                        <DialogDescription>
                                            Crea una cuenta asignada a una
                                            organización y define su rol global
                                            inicial.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <form
                                        onSubmit={submit}
                                        className="space-y-4"
                                    >
                                        <FormErrorSummary errors={formErrors} />
                                        <div className="space-y-1.5">
                                            <Label htmlFor="u-org">
                                                Organización *
                                            </Label>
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
                                                <SelectTrigger
                                                    id="u-org"
                                                    aria-invalid={Boolean(
                                                        formErrors.organization_id,
                                                    )}
                                                    aria-describedby={
                                                        formErrors.organization_id
                                                            ? 'u-org-error'
                                                            : undefined
                                                    }
                                                >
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
                                            <FieldError
                                                id="u-org-error"
                                                message={
                                                    formErrors.organization_id
                                                }
                                            />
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
                                                aria-invalid={Boolean(
                                                    formErrors.name,
                                                )}
                                                aria-describedby={
                                                    formErrors.name
                                                        ? 'u-name-error'
                                                        : undefined
                                                }
                                                placeholder="Nombre completo"
                                            />
                                            <FieldError
                                                id="u-name-error"
                                                message={formErrors.name}
                                            />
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
                                                aria-invalid={Boolean(
                                                    formErrors.email,
                                                )}
                                                aria-describedby={
                                                    formErrors.email
                                                        ? 'u-email-error'
                                                        : undefined
                                                }
                                                placeholder="usuario@empresa.com"
                                            />
                                            <FieldError
                                                id="u-email-error"
                                                message={formErrors.email}
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                                            <div className="min-w-0 space-y-1.5">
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
                                                    aria-invalid={Boolean(
                                                        formErrors.password,
                                                    )}
                                                    aria-describedby={
                                                        formErrors.password
                                                            ? 'u-pass-error'
                                                            : undefined
                                                    }
                                                />
                                                <FieldError
                                                    id="u-pass-error"
                                                    message={
                                                        formErrors.password
                                                    }
                                                />
                                            </div>
                                            <div className="min-w-0 space-y-1.5">
                                                <Label htmlFor="u-role">
                                                    Rol *
                                                </Label>
                                                <Select
                                                    value={form.data.role}
                                                    onValueChange={(v) =>
                                                        form.setData('role', v)
                                                    }
                                                >
                                                    <SelectTrigger
                                                        id="u-role"
                                                        aria-invalid={Boolean(
                                                            roleError,
                                                        )}
                                                        aria-describedby={
                                                            roleError
                                                                ? 'u-role-error'
                                                                : undefined
                                                        }
                                                    >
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
                                                <FieldError
                                                    id="u-role-error"
                                                    message={roleError}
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
                                                    : 'Crear usuario'}
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        ) : undefined
                    }
                    stats={[
                        {
                            label: 'Usuarios registrados',
                            value: users.total,
                            subtext: `${users.data.length} en página`,
                            icon: Users,
                        },
                        {
                            label: 'Cuentas activas',
                            value: activeCount,
                            subtext: 'Con acceso habilitado',
                            icon: UserCheck,
                            tone: 'success',
                        },
                        {
                            label: 'Organizaciones',
                            value: organizations.length,
                            subtext: 'Disponibles en ámbito',
                            icon: Building2,
                        },
                    ]}
                />

                {users.data.length === 0 ? (
                    <EmptyState
                        icon={Users}
                        title="No hay usuarios visibles"
                        description="No se encontraron usuarios en tu ámbito organizacional."
                    />
                ) : (
                    <Card className="overflow-hidden rounded-xl border border-border bg-card py-0 shadow-none">
                        <CardContent className="p-0">
                            <div
                                role="region"
                                aria-label="Listado de usuarios"
                                tabIndex={0}
                                className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary"
                            >
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-border bg-surface-soft/55 text-xs font-medium text-muted-foreground">
                                            <th className="px-4 py-3">
                                                Usuario
                                            </th>
                                            <th className="px-4 py-3">
                                                Organización
                                            </th>
                                            <th className="px-4 py-3">Roles</th>
                                            <th className="px-4 py-3">
                                                Estado
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border-subtle">
                                        {users.data.map((u) => (
                                            <tr
                                                key={u.id}
                                                className="transition-colors duration-150 hover:bg-surface-hover/55"
                                            >
                                                <td className="px-4 py-3.5">
                                                    <div className="flex items-center gap-3">
                                                        <span
                                                            aria-hidden="true"
                                                            className="flex size-8 shrink-0 items-center justify-center rounded-full border border-status-info-border bg-accent text-xs font-semibold text-primary"
                                                        >
                                                            {getInitials(
                                                                u.name,
                                                            )}
                                                        </span>
                                                        <div className="min-w-0">
                                                            <div className="truncate font-medium text-ink">
                                                                {u.name}
                                                            </div>
                                                            <div className="truncate text-xs text-muted-foreground">
                                                                {u.email}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 text-xs text-foreground">
                                                    {u.organization?.name ??
                                                        '—'}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <div className="flex flex-wrap gap-1.5">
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
                                                <td className="px-4 py-3.5 whitespace-nowrap">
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
