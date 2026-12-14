import { Head } from '@inertiajs/react';
import { KeyRound, Shield, Users } from 'lucide-react';
import { ModuleHero } from '@/components/shared/module-hero';
import { SemanticBadge } from '@/components/shared/status-badge';
import { Card, CardContent } from '@/components/ui/card';
import type { Role } from '@/types/auth';

type RoleRow = Role & { users_count: number };

export default function AdminRolesIndex({ roles }: { roles: RoleRow[] }) {
    const totalAssignments = roles.reduce((acc, r) => acc + r.users_count, 0);

    return (
        <>
            <Head title="Roles" />
            <div className="space-y-6">
                <ModuleHero
                    title="Roles del sistema"
                    description="Catálogo de roles globales y permisos de acceso definidos en el contrato de seguridad."
                    stats={[
                        {
                            label: 'Roles definidos',
                            value: roles.length,
                            subtext: 'Control basado en roles',
                            icon: Shield,
                        },
                        {
                            label: 'Asignaciones activas',
                            value: totalAssignments,
                            subtext: 'Usuarios vinculados',
                            icon: Users,
                            tone: 'success',
                        },
                        {
                            label: 'Seguridad',
                            value: 'Servidor',
                            subtext: 'Policies & Gates Laravel',
                            icon: KeyRound,
                        },
                    ]}
                />

                <Card className="overflow-hidden rounded-xl border border-border bg-card py-0 shadow-none">
                    <CardContent className="p-0">
                        <div
                            role="region"
                            aria-label="Catálogo de roles del sistema"
                            tabIndex={0}
                            className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary"
                        >
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-border bg-surface-soft/55 text-xs font-medium text-muted-foreground">
                                        <th className="px-4 py-3">Rol</th>
                                        <th className="px-4 py-3">Slug</th>
                                        <th className="px-4 py-3">
                                            Descripción
                                        </th>
                                        <th className="px-4 py-3 text-right">
                                            Usuarios
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border-subtle">
                                    {roles.map((role) => (
                                        <tr
                                            key={role.id}
                                            className="transition-colors duration-150 hover:bg-surface-hover/55"
                                        >
                                            <td className="px-4 py-3.5 font-medium text-ink">
                                                {role.name}
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap">
                                                <SemanticBadge
                                                    label={role.slug}
                                                    variant="neutral"
                                                    className="font-mono"
                                                />
                                            </td>
                                            <td className="px-4 py-3.5 text-xs text-muted-foreground">
                                                {role.description ?? '—'}
                                            </td>
                                            <td className="px-4 py-3.5 text-right font-semibold text-ink tabular-nums">
                                                {role.users_count}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

AdminRolesIndex.layout = {
    breadcrumbs: [
        { title: 'Administración', href: '/admin/roles' },
        { title: 'Roles', href: '/admin/roles' },
    ],
};
