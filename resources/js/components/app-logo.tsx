import { Layers } from 'lucide-react';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                <Layers className="size-5" />
            </div>
            <div className="ml-1.5 grid flex-1 text-left leading-tight">
                <span className="truncate text-sm font-semibold text-primary">
                    AbyteX
                </span>
                <span className="truncate text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
                    TRACE PLATFORM
                </span>
            </div>
        </>
    );
}
