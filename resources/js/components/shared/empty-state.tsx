import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
}: {
    icon: LucideIcon;
    title: string;
    description: string;
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
            <div className="mb-3.5 flex size-11 items-center justify-center rounded-lg border border-border-subtle bg-surface-soft text-primary">
                <Icon className="size-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold tracking-[-0.015em] text-ink">
                {title}
            </h3>
            <p className="mt-1.5 max-w-[46ch] text-sm leading-relaxed text-pretty text-muted-foreground">
                {description}
            </p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
