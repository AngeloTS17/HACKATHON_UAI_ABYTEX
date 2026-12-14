import { Head, router } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';
import { SemanticBadge } from '@/components/shared/status-badge';
import { Card, CardContent } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { formatDateTimeLima } from '@/lib/domain';
import type { AuditLogItem, Paginated, ProjectItem } from '@/types/domain';

export default function AdminAuditLogsIndex({
    projects,
    selectedProjectId,
    logs,
}: {
    projects: Pick<ProjectItem, 'id' | 'code' | 'name'>[];
    selectedProjectId: number | null;
    logs: Paginated<AuditLogItem> | null;
}) {
    const handleProjectChange = (id: string) => {
        router.get(
            '/admin/audit-logs',
            { project_id: id },
            { preserveState: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Auditoría" />
            <div className="space-y-6">
                <PageHeader
                    title="Registro de auditoría"
                    description="Historial inmutable de operaciones críticas por proyecto (solo lectura)."
                    actions={
                        projects.length > 0 ? (
                            <Select
                                value={
                                    selectedProjectId
                                        ? String(selectedProjectId)
                                        : undefined
                                }
                                onValueChange={handleProjectChange}
                            >
                                <SelectTrigger className="h-9 w-64 bg-card">
                                    <SelectValue placeholder="Seleccionar proyecto" />
                                </SelectTrigger>
                                <SelectContent>
                                    {projects.map((p) => (
                                        <SelectItem
                                            key={p.id}
                                            value={String(p.id)}
                                        >
                                            {p.code} — {p.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        ) : undefined
                    }
                />

                {!logs || logs.data.length === 0 ? (
                    <EmptyState
                        icon={ShieldCheck}
                        title="Sin registros de auditoría"
                        description="No hay eventos de auditoría disponibles para el proyecto seleccionado o tu nivel de acceso."
                    />
                ) : (
                    <Card className="rounded-xl border shadow-xs">
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-border bg-secondary/60 text-xs font-medium text-muted-foreground">
                                            <th className="px-4 py-3">Fecha</th>
                                            <th className="px-4 py-3">
                                                Usuario
                                            </th>
                                            <th className="px-4 py-3">
                                                Entidad
                                            </th>
                                            <th className="px-4 py-3">
                                                Evento
                                            </th>
                                            <th className="px-4 py-3">
                                                Detalle
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border/60">
                                        {logs.data.map((log) => (
                                            <tr
                                                key={log.id}
                                                className="hover:bg-accent/40"
                                            >
                                                <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                                                    {formatDateTimeLima(
                                                        log.created_at,
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-xs font-medium text-foreground">
                                                    {log.user?.name ??
                                                        'Sistema'}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-foreground">
                                                    {log.auditable_type} #
                                                    {log.auditable_id}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <SemanticBadge
                                                        label={log.event}
                                                        variant="info"
                                                    />
                                                </td>
                                                <td className="max-w-md truncate px-4 py-3 font-mono text-xs text-muted-foreground">
                                                    {log.new_values
                                                        ? JSON.stringify(
                                                              log.new_values,
                                                          )
                                                        : '—'}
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

AdminAuditLogsIndex.layout = {
    breadcrumbs: [
        { title: 'Administración', href: '/admin/audit-logs' },
        { title: 'Auditoría', href: '/admin/audit-logs' },
    ],
};
