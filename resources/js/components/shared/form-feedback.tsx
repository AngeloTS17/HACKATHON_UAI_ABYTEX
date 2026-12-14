import { AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Visible inline validation error paired with an input via aria-describedby.
 */
export function FieldError({
    id,
    message,
    className,
}: {
    id?: string;
    message?: string;
    className?: string;
}) {
    if (!message) {
        return null;
    }

    return (
        <p
            id={id}
            role="alert"
            className={cn(
                'mt-1 flex items-start gap-1.5 text-xs leading-snug font-medium text-destructive',
                className,
            )}
        >
            <AlertCircle
                className="mt-0.5 size-3.5 shrink-0"
                aria-hidden="true"
            />
            <span>{message}</span>
        </p>
    );
}

/**
 * Top-level alert banner summarizing all server/client validation errors.
 */
export function FormErrorSummary({
    errors,
    title = 'Revisa los campos marcados antes de continuar',
    className,
}: {
    errors: Record<string, string | undefined>;
    title?: string;
    className?: string;
}) {
    const entries = Object.entries(errors).filter(
        ([, message]) =>
            typeof message === 'string' && message.trim().length > 0,
    );

    if (entries.length === 0) {
        return null;
    }

    return (
        <div
            role="alert"
            aria-live="assertive"
            className={cn(
                'rounded-xl border border-status-error-border bg-status-error-bg px-4 py-3.5 text-status-error-fg',
                className,
            )}
        >
            <div className="flex items-start gap-2.5">
                <AlertCircle
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                />
                <div className="min-w-0 space-y-1 text-xs">
                    <p className="font-semibold">{title}</p>
                    <ul className="list-disc space-y-0.5 pl-4">
                        {entries.map(([field, message]) => (
                            <li key={field}>{message}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}
