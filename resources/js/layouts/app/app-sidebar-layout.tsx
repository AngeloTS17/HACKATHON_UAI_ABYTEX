import { usePage } from '@inertiajs/react';
import { MotionConfig } from 'motion/react';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import type { AppLayoutProps } from '@/types';

type FlashProps = {
    flash?: {
        success?: string | null;
        error?: string | null;
    };
};

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    const { flash } = usePage<FlashProps>().props;

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash?.success, flash?.error]);

    return (
        <MotionConfig reducedMotion="user">
            <AppShell variant="sidebar">
                <a
                    href="#main-content"
                    className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline-2 focus:outline-offset-2 focus:outline-brand-secondary"
                >
                    Saltar al contenido principal
                </a>
                <AppSidebar />
                <AppContent
                    variant="sidebar"
                    className="min-w-0 overflow-x-clip bg-background"
                >
                    <AppSidebarHeader breadcrumbs={breadcrumbs} />
                    <main
                        id="main-content"
                        tabIndex={-1}
                        className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 outline-none md:px-8 md:py-7"
                    >
                        {children}
                    </main>
                </AppContent>
            </AppShell>
        </MotionConfig>
    );
}
