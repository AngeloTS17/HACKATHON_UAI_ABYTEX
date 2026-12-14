import { cn } from '@/lib/utils';

export function ProgressDisplay({
    value,
    label,
    showValue = true,
    className,
}: {
    value: number;
    label?: string;
    showValue?: boolean;
    className?: string;
}) {
    const clamped = Math.max(0, Math.min(100, Math.round(value)));
    const isComplete = clamped === 100;

    return (
        <div className={cn('space-y-1.5', className)}>
            {(label || showValue) && (
                <div className="flex items-center justify-between gap-2 text-xs">
                    {label && (
                        <span className="font-medium text-foreground">
                            {label}
                        </span>
                    )}
                    {showValue && (
                        <span
                            className={cn(
                                'font-semibold tabular-nums',
                                isComplete
                                    ? 'text-status-success-fg'
                                    : 'text-primary',
                            )}
                        >
                            {clamped}%
                        </span>
                    )}
                </div>
            )}
            <div
                role="progressbar"
                aria-label={label ?? 'Progreso'}
                aria-valuenow={clamped}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 w-full overflow-hidden rounded-full bg-secondary"
            >
                <div
                    className={cn(
                        'h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none',
                        isComplete ? 'bg-status-success-fg' : 'bg-primary',
                    )}
                    style={{ width: `${clamped}%` }}
                />
            </div>
        </div>
    );
}
