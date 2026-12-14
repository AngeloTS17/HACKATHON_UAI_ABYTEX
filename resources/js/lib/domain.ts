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
    neutral: 'bg-[#f1f5f9] text-[#475569] border-[#e2e8f0]',
    info: 'bg-[#e8f2f4] text-[#074559] border-[#cce0e5]',
    success: 'bg-[#dcfce7] text-[#166534] border-[#bbf7d0]',
    warning: 'bg-[#fef3c7] text-[#92400e] border-[#fde68a]',
    error: 'bg-[#fee2e2] text-[#b91c1c] border-[#fecaca]',
    merge: 'bg-[#ede9fe] text-[#6d28d9] border-[#ddd6fe]',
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

export function getRiskSeverity(probability: number, impact: number): {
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
