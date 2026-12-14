import type { LucideIcon } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type ModuleHeroStat = {
    label: string;
    value: string | number;
    subtext?: string;
    icon?: LucideIcon;
    tone?: 'default' | 'success' | 'warning' | 'danger';
};

export function ModuleHero({
    title,
    description,
    badge,
    actions,
    aside,
    stats,
    className,
}: {
    title: string;
    description?: string;
    badge?: ReactNode;
    actions?: ReactNode;
    aside?: ReactNode;
    stats?: ModuleHeroStat[];
    className?: string;
}) {
    const reduceMotion = useReducedMotion() ?? false;
    const hasSideColumn = Boolean(aside || (stats && stats.length > 0));

    return (
        <motion.section
            aria-label={title}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
                'relative overflow-hidden rounded-2xl border border-[#0b5870]/40 bg-[#074559] p-5 text-white md:p-6 dark:bg-[#0c3140]',
                className,
            )}
        >
            <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.12]"
                viewBox="0 0 960 280"
                preserveAspectRatio="xMidYMid slice"
            >
                <defs>
                    <pattern
                        id="module-hero-grid"
                        width="32"
                        height="32"
                        patternUnits="userSpaceOnUse"
                    >
                        <path
                            d="M32 0H0V32"
                            fill="none"
                            stroke="#67d5ec"
                            strokeWidth="0.7"
                        />
                    </pattern>
                </defs>
                <rect width="960" height="280" fill="url(#module-hero-grid)" />
                <path
                    d="M540 44 C640 44 680 140 780 140 L910 140 M620 236 C700 236 720 140 780 140"
                    fill="none"
                    stroke="#67d5ec"
                    strokeWidth="1.5"
                />
                <circle cx="540" cy="44" r="4" fill="#67d5ec" />
                <circle cx="620" cy="236" r="4" fill="#67d5ec" />
                <circle cx="780" cy="140" r="5" fill="#ffffff" />
                <circle cx="910" cy="140" r="4" fill="#67d5ec" />
            </svg>

            <div
                className={cn(
                    'relative z-10 grid items-center gap-6',
                    hasSideColumn && 'lg:grid-cols-12',
                )}
            >
                <div
                    className={cn(
                        'min-w-0 space-y-3.5',
                        hasSideColumn && 'lg:col-span-6',
                    )}
                >
                    {badge && (
                        <div className="flex flex-wrap items-center gap-2">
                            {badge}
                        </div>
                    )}
                    <div className="space-y-1.5">
                        <h1 className="text-[1.625rem] leading-[1.18] font-semibold tracking-[-0.025em] text-balance text-white">
                            {title}
                        </h1>
                        {description && (
                            <p className="max-w-[66ch] text-sm leading-[1.55] text-pretty text-[#cbe7f0]">
                                {description}
                            </p>
                        )}
                    </div>
                    {actions && (
                        <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                            {actions}
                        </div>
                    )}
                </div>

                {hasSideColumn && (
                    <div className="min-w-0 lg:col-span-6">
                        {aside ? (
                            aside
                        ) : (
                            <div
                                className={cn(
                                    'grid gap-3',
                                    stats && stats.length === 2
                                        ? 'sm:grid-cols-2'
                                        : stats && stats.length >= 3
                                          ? 'sm:grid-cols-3'
                                          : 'grid-cols-1',
                                )}
                            >
                                {stats?.map((stat) => {
                                    const Icon = stat.icon;
                                    const toneClass =
                                        stat.tone === 'success'
                                            ? 'text-[#a7f3d0]'
                                            : stat.tone === 'warning'
                                              ? 'text-[#fde68a]'
                                              : stat.tone === 'danger'
                                                ? 'text-[#fecaca]'
                                                : 'text-[#67d5ec]';

                                    return (
                                        <div
                                            key={stat.label}
                                            className="flex flex-col justify-between gap-2 rounded-xl border border-white/15 bg-white/[0.08] p-3.5"
                                        >
                                            <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#cbe7f0]">
                                                <span className="truncate">
                                                    {stat.label}
                                                </span>
                                                {Icon && (
                                                    <Icon
                                                        className={cn(
                                                            'size-4 shrink-0',
                                                            toneClass,
                                                        )}
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-2xl leading-none font-semibold text-white tabular-nums">
                                                    {stat.value}
                                                </p>
                                                {stat.subtext && (
                                                    <p
                                                        className={cn(
                                                            'mt-1.5 text-xs tabular-nums',
                                                            stat.tone ===
                                                                'success'
                                                                ? 'text-[#a7f3d0]'
                                                                : stat.tone ===
                                                                    'warning'
                                                                  ? 'text-[#fde68a]'
                                                                  : stat.tone ===
                                                                      'danger'
                                                                    ? 'text-[#fecaca]'
                                                                    : 'text-[#cbe7f0]',
                                                        )}
                                                    >
                                                        {stat.subtext}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </motion.section>
    );
}
