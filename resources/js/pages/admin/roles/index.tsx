import { Head } from '@inertiajs/react';
import { PageHeader } from '@/components/shared/page-header';
import { SemanticBadge } from '@/components/shared/status-badge';
import { Card, CardContent } from '@/components/ui/card';
import type { Role } from '@/types/auth';

type RoleRow = Role & { users_count: number };

export default function AdminRolesIndex({ roles }: { roles: RoleRow[] }) {
    return (
        <>
            <Head title="Roles" />
            <div className="space-y-6">
                <PageHeader
                    title="Roles del sistema"
                    description="Catálogo de roles globales definidos en el contrato de seguridad."
                />
                <Card className="rounded-xl border shadow-xs">
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-border bg-secondary/60 text-xs font-medium text-muted-foreground">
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
                                <tbody className="divide-y divide-border/60">
                                    {roles.map((role) => (
                                        <tr
                                            key={role.id}
                                            className="hover:bg-accent/40"
                                        >
                                            <td className="px-4 py-3 font-medium text-foreground">
                                                {role.name}
                                            </td>
                                            <td className="px-4 py-3">
                                                <SemanticBadge
                                                    label={role.slug}
                                                    variant="neutral"
                                                />
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                {role.description ?? '—'}
                                            </td>
                                            <td className="px-4 py-3 text-right font-semibold tabular-nums">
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
