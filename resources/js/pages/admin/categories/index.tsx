import { Head } from '@inertiajs/react';
import { PageHeader } from '@/components/shared/page-header';
import { SemanticBadge } from '@/components/shared/status-badge';
import { Card, CardContent } from '@/components/ui/card';
import type { RequirementCategoryItem } from '@/types/domain';

type CategoryRow = RequirementCategoryItem & { requirements_count: number };

export default function AdminCategoriesIndex({
    categories,
}: {
    categories: CategoryRow[];
}) {
    return (
        <>
            <Head title="Categorías" />
            <div className="space-y-6">
                <PageHeader
                    title="Categorías de requerimientos"
                    description="Catálogo estándar de clasificación de requerimientos."
                />
                <Card className="rounded-xl border shadow-xs">
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-border bg-secondary/60 text-xs font-medium text-muted-foreground">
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
                                <tbody className="divide-y divide-border/60">
                                    {categories.map((cat) => (
                                        <tr
                                            key={cat.id}
                                            className="hover:bg-accent/40"
                                        >
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2 font-medium text-foreground">
                                                    <span
                                                        className="inline-block size-3 rounded-full border border-border"
                                                        style={{
                                                            backgroundColor:
                                                                cat.color ??
                                                                '#074559',
                                                        }}
                                                    />
                                                    <span>{cat.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                {cat.description ?? '—'}
                                            </td>
                                            <td className="px-4 py-3 text-right font-semibold tabular-nums">
                                                {cat.requirements_count}
                                            </td>
                                            <td className="px-4 py-3">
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
