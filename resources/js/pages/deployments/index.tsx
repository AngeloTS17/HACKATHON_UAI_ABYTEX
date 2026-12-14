import { Head, Link } from '@inertiajs/react';
import {
    CheckCircle2,
    Layers,
    Rocket,
    Server,
    ShieldCheck,
} from 'lucide-react';
import { ModuleHero } from '@/components/shared/module-hero';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const plannedCapabilities = [
    {
        icon: Server,
        title: 'Registro por ambiente',
        description:
            'Seguimiento diferenciado entre despliegues en desarrollo, QA, staging y producción sin mezclarlos con el avance funcional.',
    },
    {
        icon: Layers,
        title: 'Vínculo con requerimientos',
        description:
            'Relación auditable mediante la tabla deployment_requirement para saber exactamente qué requerimientos integran cada entrega.',
    },
    {
        icon: CheckCircle2,
        title: 'Conformidad del cliente',
        description:
            'Validación posterior al despliegue para que IBR y Waytech confirmen entregas de forma independiente al merge de código.',
    },
];

export default function DeploymentsIndex() {
    return (
        <>
            <Head title="Despliegues" />
            <div className="space-y-6">
                <ModuleHero
                    title="Despliegues"
                    description="Historial de versiones, ambientes y confirmación de entregas por proyecto, separado del porcentaje de avance funcional."
                    badge={
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/12 px-2.5 py-0.5 text-xs font-medium text-[#cbe7f0]">
                            <Rocket className="size-3.5" aria-hidden="true" />
                            <span>Planificado · Fase 6</span>
                        </span>
                    }
                    actions={
                        <Button
                            asChild
                            size="sm"
                            className="bg-white font-semibold text-[#074559] hover:bg-[#eaf2f5] focus-visible:outline-white"
                        >
                            <Link href="/requirements">
                                Ir a requerimientos
                            </Link>
                        </Button>
                    }
                    stats={[
                        {
                            label: 'Esquema de datos',
                            value: 'Listo',
                            subtext: 'deployments & pivote',
                            icon: ShieldCheck,
                            tone: 'success',
                        },
                        {
                            label: 'Habilitación',
                            value: 'Fase 6',
                            subtext: 'Endpoints y vistas',
                            icon: Rocket,
                        },
                    ]}
                />

                <div className="grid gap-4 md:grid-cols-3">
                    {plannedCapabilities.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Card
                                key={item.title}
                                className="rounded-xl border border-border bg-card shadow-none"
                            >
                                <CardHeader className="flex flex-row items-center gap-3 pb-2">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-status-info-border bg-status-info-bg text-primary">
                                        <Icon
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </div>
                                    <CardTitle className="text-base font-semibold text-ink">
                                        {item.title}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm leading-relaxed text-muted-foreground">
                                        {item.description}
                                    </p>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </div>
        </>
    );
}

DeploymentsIndex.layout = {
    breadcrumbs: [{ title: 'Despliegues', href: '/deployments' }],
};
