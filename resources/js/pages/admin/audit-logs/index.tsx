import { Head, router } from '@inertiajs/react';
import { FolderKanban, History, ShieldCheck } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { ModuleHero } from '@/components/shared/module-hero';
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

    const selectedProject = projects.find((p) => p.id === selectedProjectId);

    const getEventVariant = (event: string) => {
        const lower = event.toLowerCase();
        if (lower.includes('close') || lower.includes('create')) {
            return 'success' as const;
        }
        if (lower.includes('reopen') || lower.includes('risk')) {
            return 'warning' as const;
        }
        if (lower.includes('delete') || lower.includes('error')) {
            return 'error' as const;
        }
        return 'info' as const;
    };

    return (
        <>
            <Head title="Auditoría" />
            <div className="space-y-6">
                <ModuleHero
                    title="Registro de auditoría"
                    description="Historial inmutable de operaciones críticas por proyecto en modo de solo lectura."
                    actions={
                        projects.length > 0 ? (
                            <div className="w-full min-w-64 sm:w-72">
                                <Select
                                    value={
                                        selectedProjectId
                                            ? String(selectedProjectId)
                                            : undefined
                                    }
                                    onValueChange={handleProjectChange}
                                >
                                    <SelectTrigger
                                        aria-label="Seleccionar proyecto para auditoría"
                                        className="h-9 w-full border-white/25 bg-white text-ink"
                                    >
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
                            </div>
                        ) : undefined
                    }
                    stats={[
                        {
                            label: 'Eventos registrados',
                            value: logs?.total ?? 0,
                            subtext: logs
                                ? `${logs.data.length} en página`
                                : 'Sin datos',
                            icon: History,
                        },
                        {
                            label: 'Proyecto activo',
                            value: selectedProject?.code ?? '—',
                            subtext: selectedProject?.name ?? 'Sin selección',
                            icon: FolderKanban,
                        },
                        {
                            label: 'Integridad',
                            value: 'Inmutable',
                            subtext: 'Solo lectura',
                            icon: ShieldCheck,
                            tone: 'success',
                        },
                    ]}
                />

                {!logs || logs.data.length === 0 ? (
                    <EmptyState
                        icon={ShieldCheck}
                        title="Sin registros de auditoría"
                        description="No hay eventos de auditoría disponibles para el proyecto seleccionado o tu nivel de acceso."
                    />
                ) : (
                    <Card className="overflow-hidden rounded-xl border border-border bg-card py-0 shadow-none">
                        <CardContent className="p-0">
                            <div
                                role="region"
                                aria-label="Registros de auditoría"
                                tabIndex={0}
                                className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary"
                            >
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-border bg-surface-soft/55 text-xs font-medium text-muted-foreground">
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
                                    <tbody className="divide-y divide-border-subtle">
                                        {logs.data.map((log) => {
                                            const serialized = log.new_values
                                                ? JSON.stringify(log.new_values)
                                                : '—';
                                            return (
                                                <tr
                                                    key={log.id}
                                                    className="transition-colors duration-150 hover:bg-surface-hover/55"
                                                >
                                                    <td className="px-4 py-3.5 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                                                        {formatDateTimeLima(
                                                            log.created_at,
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3.5 text-xs font-medium text-ink">
                                                        {log.user?.name ??
                                                            'Sistema'}
                                                    </td>
                                                    <td className="px-4 py-3.5 font-mono text-xs text-foreground">
                                                        {log.auditable_type} #
                                                        {log.auditable_id}
                                                    </td>
                                                    <td className="px-4 py-3.5 whitespace-nowrap">
                                                        <SemanticBadge
                                                            label={log.event}
                                                            variant={getEventVariant(
                                                                log.event,
                                                            )}
                                                        />
                                                    </td>
                                                    <td
                                                        title={serialized}
                                                        className="max-w-md truncate px-4 py-3.5 font-mono text-xs text-muted-foreground"
                                                    >
                                                        {serialized}
                                                    </td>
                                                </tr>
                                            );
                                        })}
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
