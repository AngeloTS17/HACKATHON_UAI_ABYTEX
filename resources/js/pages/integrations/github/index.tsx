import { Head, Link } from '@inertiajs/react';
import {
    GitBranch,
    GitPullRequest,
    KeyRound,
    ShieldCheck,
    Webhook,
} from 'lucide-react';
import { ModuleHero } from '@/components/shared/module-hero';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const plannedCapabilities = [
    {
        icon: KeyRound,
        title: 'GitHub App y repositorios',
        description:
            'Conexión por organización y proyecto con permisos mínimos autorizados para vincular repositorios frontend y backend.',
    },
    {
        icon: Webhook,
        title: 'Webhooks verificados e idempotentes',
        description:
            'Validación estricta de firma X-Hub-Signature-256 sobre el cuerpo crudo y deduplicación por X-GitHub-Delivery.',
    },
    {
        icon: GitPullRequest,
        title: 'Trazabilidad de Pull Requests',
        description:
            'Asociación auditable de PRs con múltiples requerimientos sin cerrar ni modificar automáticamente el progreso funcional.',
    },
];

export default function GithubIntegrationIndex() {
    return (
        <>
            <Head title="Integración GitHub" />
            <div className="space-y-6">
                <ModuleHero
                    title="Integración con GitHub"
                    description="Conexión de GitHub App, repositorios autorizados, Pull Requests y recepción segura de webhooks."
                    badge={
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/12 px-2.5 py-0.5 text-xs font-medium text-[#cbe7f0]">
                            <GitBranch
                                className="size-3.5"
                                aria-hidden="true"
                            />
                            <span>Planificado · Fase 5</span>
                        </span>
                    }
                    actions={
                        <Button
                            asChild
                            size="sm"
                            className="bg-white font-semibold text-[#074559] hover:bg-[#eaf2f5] focus-visible:outline-white"
                        >
                            <Link href="/projects">Ver proyectos</Link>
                        </Button>
                    }
                    stats={[
                        {
                            label: 'Esquema de datos',
                            value: 'Listo',
                            subtext: 'Repos, PRs y webhooks',
                            icon: ShieldCheck,
                            tone: 'success',
                        },
                        {
                            label: 'Habilitación',
                            value: 'Fase 5',
                            subtext: 'Sincronización real',
                            icon: GitBranch,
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

GithubIntegrationIndex.layout = {
    breadcrumbs: [
        { title: 'Integraciones', href: '/integrations/github' },
        { title: 'GitHub', href: '/integrations/github' },
    ],
};
