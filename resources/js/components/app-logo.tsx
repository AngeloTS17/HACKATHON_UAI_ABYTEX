import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-surface-soft text-primary">
                <AppLogoIcon className="size-5" />
            </div>
            <div className="ml-1.5 flex min-w-0 flex-1 items-baseline gap-1.5 leading-none">
                <span
                    translate="no"
                    className="truncate text-[0.98rem] font-semibold tracking-[-0.025em] text-ink"
                >
                    AbyteX
                </span>
                <span className="truncate text-[0.94rem] font-medium text-brand-secondary">
                    Trace
                </span>
            </div>
        </>
    );
}
