import type { ReactNode } from 'react';

export function PageHeader({
    title,
    description,
    actions,
    badge,
}: {
    title: string;
    description?: string;
    actions?: ReactNode;
    badge?: ReactNode;
}) {
    return (
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-5">
            <div className="min-w-0 flex-1 space-y-2">
                {badge && (
                    <div className="flex flex-wrap items-center gap-2">
                        {badge}
                    </div>
                )}
                <h1 className="text-[1.625rem] leading-[1.2] font-semibold tracking-[-0.025em] text-balance text-ink">
                    {title}
                </h1>
                {description && (
                    <p className="max-w-[68ch] text-sm leading-[1.55] text-pretty text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            {actions && (
                <div className="flex shrink-0 flex-wrap items-center gap-2.5 pt-0.5">
                    {actions}
                </div>
            )}
        </header>
    );
}
