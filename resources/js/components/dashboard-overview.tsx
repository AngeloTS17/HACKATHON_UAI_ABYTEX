import { Link } from '@inertiajs/react';
import {
    Activity,
    ArrowUpRight,
    CheckCircle2,
    CircleDot,
    ClipboardList,
    Clock3,
    Code2,
    FileCheck2,
    FlaskConical,
    GitBranch,
    ListFilter,
    Rocket,
    Search,
    ShieldCheck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
    REQUIREMENT_PRIORITY_MAP,
    REQUIREMENT_STATUS_MAP,
    formatDateTimeLima,
} from '@/lib/domain';
import type {
    DashboardData,
    RequirementPriority,
    RequirementStatus,
} from '@/types/domain';

const stageIcons: Record<RequirementStatus, LucideIcon> = {
    pending: Clock3,
    analysis: Search,
    in_progress: Code2,
    in_review: FlaskConical,
    ready: FileCheck2,
    deployed: Rocket,
    validation: ShieldCheck,
    closed: CheckCircle2,
};

export function DashboardPipeline({ dashboard }: { dashboard: DashboardData }) {
    const stages = Object.keys(REQUIREMENT_STATUS_MAP) as RequirementStatus[];
    return (
        <section
            className="dash-pipeline"
            aria-labelledby="dash-pipeline-title"
        >
            <header>
                <h2 id="dash-pipeline-title">
                    <GitBranch size={20} aria-hidden="true" />
                    Pipeline de requerimientos
                </h2>
                <Link href={`/requirements?project_id=${dashboard.project.id}`}>
                    Ver requerimientos{' '}
                    <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
            </header>
            <div className="dash-pipeline-stages">
                {stages.map((status) => {
                    const Icon = stageIcons[status];
                    return (
                        <Link
                            key={status}
                            href={`/requirements?project_id=${dashboard.project.id}&status=${status}`}
                            className={`dash-pipeline-stage dash-stage--${status}`}
                        >
                            <Icon
                                size={21}
                                strokeWidth={1.7}
                                aria-hidden="true"
                            />
                            <span>{REQUIREMENT_STATUS_MAP[status].label}</span>
                            <strong>
                                {dashboard.requirements_by_status[status] ?? 0}
                            </strong>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}

export function DashboardPriority({ dashboard }: { dashboard: DashboardData }) {
    const priorities = Object.keys(
        REQUIREMENT_PRIORITY_MAP,
    ) as RequirementPriority[];
    const assigned = dashboard.summary.assigned_requirements;
    const total = dashboard.summary.total_requirements;
    const coverage = total > 0 ? Math.round((assigned / total) * 100) : 0;
    return (
        <section
            className="dash-panel dash-priority-panel"
            aria-labelledby="dash-priority-title"
        >
            <header className="dash-custom-header">
                <h2 id="dash-priority-title">
                    <ListFilter size={20} aria-hidden="true" />
                    Prioridad del trabajo
                </h2>
            </header>
            <div className="dash-priorities">
                {priorities.map((priority) => {
                    const count =
                        dashboard.requirements_by_priority[priority] ?? 0;
                    return (
                        <div
                            key={priority}
                            className={`dash-priority-row dash-priority--${priority}`}
                        >
                            <span>
                                {REQUIREMENT_PRIORITY_MAP[priority].label}
                            </span>
                            <div aria-hidden="true">
                                <i
                                    style={{
                                        width: `${total ? (count / total) * 100 : 0}%`,
                                    }}
                                />
                            </div>
                            <strong>{count}</strong>
                        </div>
                    );
                })}
            </div>
            <footer className="dash-coverage">
                <span>
                    <ClipboardList size={16} aria-hidden="true" /> Con
                    responsable asignado
                </span>
                <strong>
                    {assigned} de {total}
                    <span>{coverage}%</span>
                </strong>
            </footer>
        </section>
    );
}

export function DashboardLatest({ dashboard }: { dashboard: DashboardData }) {
    return (
        <section
            className="dash-panel dash-latest-panel"
            aria-labelledby="dash-latest-title"
        >
            <header className="dash-custom-header">
                <h2 id="dash-latest-title">
                    <Activity size={20} aria-hidden="true" />
                    Actividad del equipo
                </h2>
            </header>
            {dashboard.recent_updates.length ? (
                <ol className="dash-latest-list">
                    {dashboard.recent_updates.slice(0, 3).map((update) => (
                        <li key={update.id}>
                            <span className="dash-latest-symbol">
                                <CircleDot size={18} aria-hidden="true" />
                            </span>
                            <div>
                                {update.requirement ? (
                                    <Link
                                        href={`/requirements/${update.requirement.id}`}
                                    >
                                        {update.requirement.code}
                                    </Link>
                                ) : null}
                                <strong>{update.title}</strong>
                                <p>{update.user?.name ?? 'Sistema'}</p>
                                <time dateTime={update.created_at}>
                                    {formatDateTimeLima(update.created_at)}
                                </time>
                            </div>
                        </li>
                    ))}
                </ol>
            ) : (
                <p className="dash-latest-empty">
                    Los avances del equipo aparecerán aquí cuando se registren.
                </p>
            )}
        </section>
    );
}
