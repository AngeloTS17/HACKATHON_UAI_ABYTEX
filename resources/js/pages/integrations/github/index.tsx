import { Head } from '@inertiajs/react';
import { GitBranch } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';

export default function GithubIntegrationIndex() {
    return (
        <>
            <Head title="Integración GitHub" />
            <div className="space-y-6">
                <PageHeader
                    title="Integración con GitHub"
                    description="Conexión de GitHub App, repositorios autorizados, Pull Requests y webhooks."
                />
                <EmptyState
                    icon={GitBranch}
                    title="Módulo planificado para Fase 5"
                    description="El esquema de instalaciones, repositorios, Pull Requests y webhooks ya está preparado en la base de datos. La sincronización y recepción de webhooks se habilitará en la Fase 5."
                />
            </div>
        </>
    );
}

GithubIntegrationIndex.layout = {
    breadcrumbs: [
        { title: 'Integraciones', href: '/integrations/github' },
        { title: 'GitHub', href: '/integrations/github' },
    ],
};
