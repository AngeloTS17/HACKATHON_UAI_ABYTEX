import { Head } from '@inertiajs/react';
import { Rocket } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';

export default function DeploymentsIndex() {
    return (
        <>
            <Head title="Despliegues" />
            <div className="space-y-6">
                <PageHeader
                    title="Despliegues"
                    description="Historial de versiones, ambientes y confirmación de entregas por proyecto."
                />
                <EmptyState
                    icon={Rocket}
                    title="Módulo planificado para Fase 6"
                    description="Las tablas deployments y deployment_requirement ya están listas en la base de datos. Los endpoints y pantallas de gestión de entregas se habilitarán en la Fase 6."
                />
            </div>
        </>
    );
}

DeploymentsIndex.layout = {
    breadcrumbs: [{ title: 'Despliegues', href: '/deployments' }],
};
