import { Badge } from '@/components/ui/badge';
import {
    PROJECT_STATUS_MAP,
    REQUIREMENT_PRIORITY_MAP,
    REQUIREMENT_STATUS_MAP,
    RISK_STATUS_MAP,
    SEMANTIC_BADGE_CLASSES,
    SEMANTIC_DOT_CLASSES,
    getRiskSeverity,
    type SemanticVariant,
} from '@/lib/domain';
import { cn } from '@/lib/utils';
import type {
    ProjectStatus,
    RequirementPriority,
    RequirementStatus,
    RiskStatus,
} from '@/types/domain';

export function SemanticBadge({
    label,
    variant,
    className,
}: {
    label: string;
    variant: SemanticVariant;
    className?: string;
}) {
    return (
        <Badge
            variant="outline"
            className={cn(
                'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap',
                SEMANTIC_BADGE_CLASSES[variant],
                className,
            )}
        >
            <span
                aria-hidden="true"
                className={cn(
                    'size-1.5 shrink-0 rounded-full',
                    SEMANTIC_DOT_CLASSES[variant],
                )}
            />
            <span>{label}</span>
        </Badge>
    );
}

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
    const config = PROJECT_STATUS_MAP[status] ?? {
        label: status,
        variant: 'neutral' as SemanticVariant,
    };
    return <SemanticBadge label={config.label} variant={config.variant} />;
}

export function RequirementStatusBadge({
    status,
}: {
    status: RequirementStatus;
}) {
    const config = REQUIREMENT_STATUS_MAP[status] ?? {
        label: status,
        variant: 'neutral' as SemanticVariant,
    };
    return <SemanticBadge label={config.label} variant={config.variant} />;
}

export function RequirementPriorityBadge({
    priority,
}: {
    priority: RequirementPriority;
}) {
    const config = REQUIREMENT_PRIORITY_MAP[priority] ?? {
        label: priority,
        variant: 'neutral' as SemanticVariant,
    };
    return <SemanticBadge label={config.label} variant={config.variant} />;
}

export function RiskStatusBadge({ status }: { status: RiskStatus }) {
    const config = RISK_STATUS_MAP[status] ?? {
        label: status,
        variant: 'neutral' as SemanticVariant,
    };
    return <SemanticBadge label={config.label} variant={config.variant} />;
}

export function RiskSeverityBadge({
    probability,
    impact,
}: {
    probability: number;
    impact: number;
}) {
    const severity = getRiskSeverity(probability, impact);
    return (
        <SemanticBadge
            label={`${severity.label} (${severity.score})`}
            variant={severity.variant}
        />
    );
}
