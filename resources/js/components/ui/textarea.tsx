import * as React from 'react';

import { cn } from '@/lib/utils';

/**
 * Multi-line text field aligned with Input tokens and accessible focus styling.
 */
function Textarea({
    className,
    ...props
}: React.ComponentProps<'textarea'>) {
    return (
        <textarea
            data-slot="textarea"
            className={cn(
                'flex min-h-24 w-full min-w-0 rounded-lg border border-input bg-card px-3 py-2 text-base leading-relaxed text-ink transition-[border-color,box-shadow,background-color] duration-150 ease-out outline-none placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
                'focus-visible:border-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary/45 focus-visible:ring-4 focus-visible:ring-primary/10',
                'aria-invalid:border-destructive aria-invalid:ring-4 aria-invalid:ring-destructive/15',
                className,
            )}
            {...props}
        />
    );
}

export { Textarea };
