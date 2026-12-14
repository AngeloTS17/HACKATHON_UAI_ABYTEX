import type {
    ProjectStatus,
    RequirementPriority,
    RequirementStatus,
    RiskStatus,
} from '@/types/domain';

export type SemanticVariant =
    | 'neutral'
    | 'info'
    | 'success'
    | 'warning'
    | 'error'
    | 'merge';

export const SEMANTIC_BADGE_CLASSES: Record<SemanticVariant, string> = {
    neutral:
        'bg-status-neutral-bg text-status-neutral-fg border-status-neutral-border',
    info: 'bg-status-info-bg text-status-info-fg border-status-info-border',
    success:
        'bg-status-success-bg text-status-success-fg border-status-success-border',
    warning:
        'bg-status-warning-bg text-status-warning-fg border-status-warning-border',
    error: 'bg-status-error-bg text-status-error-fg border-status-error-border',
    merge: 'bg-status-merge-bg text-status-merge-fg border-status-merge-border',
};

export const SEMANTIC_DOT_CLASSES: Record<SemanticVariant, string> = {
    neutral: 'bg-status-neutral-fg',
    info: 'bg-brand-secondary',
    success: 'bg-status-success-fg',
    warning: 'bg-status-warning-fg',
    error: 'bg-status-error-fg',
    merge: 'bg-status-merge-fg',
};

export const PROJECT_STATUS_MAP: Record<
    ProjectStatus,
    { label: string; variant: SemanticVariant }
> = {
    active: { label: 'Activo', variant: 'success' },
    paused: { label: 'Pausado', variant: 'warning' },
    completed: { label: 'Completado', variant: 'success' },
};

export const REQUIREMENT_STATUS_MAP: Record<
    RequirementStatus,
    { label: string; variant: SemanticVariant }
> = {
    pending: { label: 'Pendiente', variant: 'neutral' },
    analysis: { label: 'En análisis', variant: 'info' },
    in_progress: { label: 'En desarrollo', variant: 'info' },
    in_review: { label: 'En revisión / QA', variant: 'warning' },
    ready: { label: 'Listo para desplegar', variant: 'info' },
    deployed: { label: 'Desplegado', variant: 'success' },
    validation: { label: 'En validación del cliente', variant: 'warning' },
    closed: { label: 'Cerrado', variant: 'success' },
};

export const REQUIREMENT_PRIORITY_MAP: Record<
    RequirementPriority,
    { label: string; variant: SemanticVariant }
> = {
    low: { label: 'Baja', variant: 'neutral' },
    medium: { label: 'Media', variant: 'info' },
    high: { label: 'Alta', variant: 'warning' },
    critical: { label: 'Crítica', variant: 'error' },
};

export const RISK_STATUS_MAP: Record<
    RiskStatus,
    { label: string; variant: SemanticVariant }
> = {
    open: { label: 'Abierto', variant: 'warning' },
    monitoring: { label: 'En seguimiento', variant: 'info' },
    mitigated: { label: 'Mitigado', variant: 'success' },
    accepted: { label: 'Aceptado', variant: 'neutral' },
};

export const GITHUB_PR_STATE_MAP: Record<
    'open' | 'closed' | 'merged',
    { label: string; variant: SemanticVariant }
> = {
    open: { label: 'Abierto', variant: 'info' },
    closed: { label: 'Cerrado sin fusionar', variant: 'neutral' },
    merged: { label: 'Fusionado', variant: 'merge' },
};

export const GITHUB_INSTALLATION_STATUS_MAP: Record<
    'active' | 'suspended' | 'revoked',
    { label: string; variant: SemanticVariant }
> = {
    active: { label: 'Activa', variant: 'success' },
    suspended: { label: 'Suspendida', variant: 'warning' },
    revoked: { label: 'Revocada', variant: 'error' },
};

export const GITHUB_WEBHOOK_STATUS_MAP: Record<
    'pending' | 'processed' | 'failed' | 'ignored',
    { label: string; variant: SemanticVariant }
> = {
    pending: { label: 'Pendiente', variant: 'neutral' },
    processed: { label: 'Procesado', variant: 'success' },
    failed: { label: 'Fallido', variant: 'error' },
    ignored: { label: 'Ignorado', variant: 'neutral' },
};

export function getRiskSeverity(
    probability: number,
    impact: number,
): {
    score: number;
    label: string;
    variant: SemanticVariant;
} {
    const score = probability * impact;
    if (score <= 4) {
        return { score, label: 'Bajo', variant: 'neutral' };
    }
    if (score <= 9) {
        return { score, label: 'Moderado', variant: 'warning' };
    }
    if (score <= 16) {
        return { score, label: 'Alto', variant: 'warning' };
    }
    return { score, label: 'Crítico', variant: 'error' };
}

export function formatDateLima(isoOrDate: string | null | undefined): string {
    if (!isoOrDate) {
        return '—';
    }
    const parsed = new Date(isoOrDate);
    if (Number.isNaN(parsed.getTime())) {
        return isoOrDate;
    }
    return new Intl.DateTimeFormat('es-PE', {
        timeZone: 'America/Lima',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(parsed);
}

export function formatDateTimeLima(
    isoOrDate: string | null | undefined,
): string {
    if (!isoOrDate) {
        return '—';
    }
    const parsed = new Date(isoOrDate);
    if (Number.isNaN(parsed.getTime())) {
        return isoOrDate;
    }
    return new Intl.DateTimeFormat('es-PE', {
        timeZone: 'America/Lima',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).format(parsed);
}

export function formatFileSize(bytes: number): string {
    if (bytes < 1024) {
        return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const ALLOWED_NEXT_STATUSES: Record<
    RequirementStatus,
    RequirementStatus[]
> = {
    pending: ['pending', 'analysis', 'in_progress'],
    analysis: ['analysis', 'in_progress', 'pending'],
    in_progress: ['in_progress', 'analysis', 'in_review'],
    in_review: ['in_review', 'in_progress', 'ready'],
    ready: ['ready', 'in_progress', 'in_review', 'deployed'],
    deployed: ['deployed', 'in_progress', 'validation'],
    validation: ['validation', 'in_progress', 'in_review', 'deployed'],
    closed: [],
};
