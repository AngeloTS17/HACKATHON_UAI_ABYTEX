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
                        <span className="font-semibold text-primary tabular-nums">
                            {clamped}%
                        </span>
                    )}
                </div>
            )}
            <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${clamped}%` }}
                />
            </div>
        </div>
    );
}
