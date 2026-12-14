import { Head } from '@inertiajs/react';
import { CheckCircle2, ClipboardList, Tag } from 'lucide-react';
import { ModuleHero } from '@/components/shared/module-hero';
import { SemanticBadge } from '@/components/shared/status-badge';
import { Card, CardContent } from '@/components/ui/card';
import type { RequirementCategoryItem } from '@/types/domain';

type CategoryRow = RequirementCategoryItem & { requirements_count: number };

export default function AdminCategoriesIndex({
    categories,
}: {
    categories: CategoryRow[];
}) {
    const activeCount = categories.filter((c) => c.is_active).length;
    const totalRequirements = categories.reduce(
        (acc, c) => acc + c.requirements_count,
        0,
    );

    return (
        <>
            <Head title="Categorías" />
            <div className="space-y-6">
                <ModuleHero
                    title="Categorías de requerimientos"
                    description="Catálogo estándar para clasificar los requerimientos funcionales, técnicos y operativos."
                    stats={[
                        {
                            label: 'Categorías activas',
                            value: activeCount,
                            subtext: `De ${categories.length} registradas`,
                            icon: CheckCircle2,
                            tone: 'success',
                        },
                        {
                            label: 'Clasificados',
                            value: totalRequirements,
                            subtext: 'Requerimientos totales',
                            icon: ClipboardList,
                        },
                        {
                            label: 'Catálogo',
                            value: categories.length,
                            subtext: 'Tipos disponibles',
                            icon: Tag,
                        },
                    ]}
                />

                <Card className="overflow-hidden rounded-xl border border-border bg-card py-0 shadow-none">
                    <CardContent className="p-0">
                        <div
                            role="region"
                            aria-label="Catálogo de categorías de requerimientos"
                            tabIndex={0}
                            className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary"
                        >
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-border bg-surface-soft/55 text-xs font-medium text-muted-foreground">
                                        <th className="px-4 py-3">Categoría</th>
                                        <th className="px-4 py-3">
                                            Descripción
                                        </th>
                                        <th className="px-4 py-3 text-right">
                                            Requerimientos
                                        </th>
                                        <th className="px-4 py-3">Estado</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border-subtle">
                                    {categories.map((cat) => (
                                        <tr
                                            key={cat.id}
                                            className="transition-colors duration-150 hover:bg-surface-hover/55"
                                        >
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-2.5 font-medium text-ink">
                                                    <span
                                                        aria-hidden="true"
                                                        className="inline-block size-3.5 shrink-0 rounded-full border border-black/10 ring-2 ring-surface-soft dark:border-white/15"
                                                        style={{
                                                            backgroundColor:
                                                                cat.color ??
                                                                '#074559',
                                                        }}
                                                    />
                                                    <span>{cat.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-xs text-muted-foreground">
                                                {cat.description ?? '—'}
                                            </td>
                                            <td className="px-4 py-3.5 text-right font-semibold text-ink tabular-nums">
                                                {cat.requirements_count}
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap">
                                                <SemanticBadge
                                                    label={
                                                        cat.is_active
                                                            ? 'Activa'
                                                            : 'Inactiva'
                                                    }
                                                    variant={
                                                        cat.is_active
                                                            ? 'success'
                                                            : 'neutral'
                                                    }
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

AdminCategoriesIndex.layout = {
    breadcrumbs: [
        { title: 'Administración', href: '/admin/categories' },
        { title: 'Categorías', href: '/admin/categories' },
    ],
};
