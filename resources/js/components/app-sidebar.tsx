import { Link, usePage } from '@inertiajs/react';
import {
    BarChart3,
    ChevronDown,
    ClipboardList,
    FolderKanban,
    GitBranch,
    LayoutGrid,
    Rocket,
    Settings,
} from 'lucide-react';
import { useState } from 'react';
import AppLogo from '@/components/app-logo';
import { NavUser } from '@/components/nav-user';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    SidebarSeparator,
} from '@/components/ui/sidebar';
import type { Auth } from '@/types';

const generalItems = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        prefix: '/dashboard',
        icon: LayoutGrid,
    },
    {
        title: 'Proyectos',
        href: '/projects',
        prefix: '/projects',
        icon: FolderKanban,
    },
    {
        title: 'Requerimientos',
        href: '/requirements',
        prefix: '/requirements',
        icon: ClipboardList,
    },
    {
        title: 'Despliegues',
        href: '/deployments',
        prefix: '/deployments',
        icon: Rocket,
    },
    {
        title: 'Reportes',
        href: '/reports/traceability',
        prefix: '/reports',
        icon: BarChart3,
    },
];

const adminSubItems = [
    {
        title: 'Organizaciones',
        href: '/admin/organizations',
        roles: ['superadmin', 'manager'],
    },
    {
        title: 'Usuarios',
        href: '/admin/users',
        roles: ['superadmin', 'manager', 'technical_lead'],
    },
    {
        title: 'Roles',
        href: '/admin/roles',
        roles: ['superadmin', 'manager', 'technical_lead'],
    },
    {
        title: 'Categorías',
        href: '/admin/categories',
        roles: ['superadmin', 'manager', 'technical_lead'],
    },
    {
        title: 'Auditoría',
        href: '/admin/audit-logs',
        roles: ['superadmin', 'manager', 'technical_lead'],
    },
];

export function AppSidebar() {
    const page = usePage<{ auth: Auth }>();
    const currentUrl = page.url.split('?')[0];
    const userRoleSlugs = (page.props.auth?.user?.roles ?? []).map(
        (role) => role.slug,
    );

    const visibleAdminItems = adminSubItems.filter(
        (item) =>
            userRoleSlugs.length === 0 ||
            item.roles.some((slug) => userRoleSlugs.includes(slug)),
    );

    const [integrationsOpen, setIntegrationsOpen] = useState(
        currentUrl.startsWith('/integrations'),
    );
    const [adminOpen, setAdminOpen] = useState<boolean>(true);

    const isActivePrefix = (prefix: string) =>
        currentUrl === prefix || currentUrl.startsWith(`${prefix}/`);

    return (
        <Sidebar collapsible="icon" variant="sidebar">
            <SidebarHeader className="px-3 pt-2.5 pb-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="h-10 hover:bg-surface-hover"
                        >
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarSeparator className="mx-3 bg-sidebar-border" />

            <SidebarContent className="[scrollbar-width:none] gap-1 overflow-x-hidden px-2 py-1.5 [&::-webkit-scrollbar]:hidden">
                <SidebarGroup className="p-1.5">
                    <SidebarGroupLabel className="h-6 px-2 text-[11px] font-medium text-muted-foreground">
                        Espacio de trabajo
                    </SidebarGroupLabel>
                    <SidebarMenu className="space-y-0.5">
                        {generalItems.map((item) => {
                            const active = isActivePrefix(item.prefix);
                            const Icon = item.icon;
                            return (
                                <SidebarMenuItem key={item.href}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={active}
                                        tooltip={{ children: item.title }}
                                        className={
                                            active
                                                ? 'h-8 bg-primary font-medium text-primary-foreground transition-[background-color,color] duration-150 ease-out hover:bg-primary-hover hover:text-primary-foreground data-[active=true]:bg-primary data-[active=true]:text-primary-foreground'
                                                : 'h-8 text-foreground transition-[background-color,color] duration-150 ease-out hover:bg-surface-hover hover:text-primary'
                                        }
                                    >
                                        <Link href={item.href} prefetch>
                                            <Icon
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            );
                        })}
                    </SidebarMenu>
                </SidebarGroup>

                <SidebarGroup className="p-1.5">
                    <SidebarGroupLabel className="h-6 px-2 text-[11px] font-medium text-muted-foreground">
                        Configuración
                    </SidebarGroupLabel>
                    <SidebarMenu className="space-y-0.5">
                        <Collapsible
                            open={integrationsOpen}
                            onOpenChange={setIntegrationsOpen}
                        >
                            <SidebarMenuItem>
                                <CollapsibleTrigger asChild>
                                    <SidebarMenuButton
                                        tooltip={{ children: 'Integraciones' }}
                                        className="h-8 text-foreground transition-[background-color,color] duration-150 ease-out hover:bg-surface-hover hover:text-primary"
                                    >
                                        <GitBranch
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        <span>Integraciones</span>
                                        <ChevronDown
                                            aria-hidden="true"
                                            className={`ml-auto size-4 transition-transform duration-150 ease-out ${integrationsOpen ? 'rotate-180' : ''}`}
                                        />
                                    </SidebarMenuButton>
                                </CollapsibleTrigger>
                                <CollapsibleContent>
                                    <SidebarMenuSub className="gap-0.5 border-l border-sidebar-border py-0.5">
                                        <SidebarMenuSubItem>
                                            <SidebarMenuSubButton
                                                asChild
                                                isActive={isActivePrefix(
                                                    '/integrations/github',
                                                )}
                                                className={
                                                    isActivePrefix(
                                                        '/integrations/github',
                                                    )
                                                        ? 'h-7 bg-primary font-medium text-primary-foreground transition-[background-color,color] duration-150 ease-out hover:bg-primary-hover hover:text-primary-foreground'
                                                        : 'h-7 text-foreground transition-[background-color,color] duration-150 ease-out hover:bg-surface-hover hover:text-primary'
                                                }
                                            >
                                                <Link
                                                    href="/integrations/github"
                                                    prefetch
                                                >
                                                    <span>GitHub</span>
                                                </Link>
                                            </SidebarMenuSubButton>
                                        </SidebarMenuSubItem>
                                    </SidebarMenuSub>
                                </CollapsibleContent>
                            </SidebarMenuItem>
                        </Collapsible>

                        {visibleAdminItems.length > 0 && (
                            <Collapsible
                                open={adminOpen}
                                onOpenChange={setAdminOpen}
                            >
                                <SidebarMenuItem>
                                    <CollapsibleTrigger asChild>
                                        <SidebarMenuButton
                                            tooltip={{
                                                children: 'Administración',
                                            }}
                                            className="h-8 text-foreground transition-[background-color,color] duration-150 ease-out hover:bg-surface-hover hover:text-primary"
                                        >
                                            <Settings
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                            <span>Administración</span>
                                            <ChevronDown
                                                aria-hidden="true"
                                                className={`ml-auto size-4 transition-transform duration-150 ease-out ${adminOpen ? 'rotate-180' : ''}`}
                                            />
                                        </SidebarMenuButton>
                                    </CollapsibleTrigger>
                                    <CollapsibleContent>
                                        <SidebarMenuSub className="gap-0.5 border-l border-sidebar-border py-0.5">
                                            {visibleAdminItems.map((sub) => {
                                                const active = isActivePrefix(
                                                    sub.href,
                                                );
                                                return (
                                                    <SidebarMenuSubItem
                                                        key={sub.href}
                                                    >
                                                        <SidebarMenuSubButton
                                                            asChild
                                                            isActive={active}
                                                            className={
                                                                active
                                                                    ? 'h-7 bg-primary font-medium text-primary-foreground transition-[background-color,color] duration-150 ease-out hover:bg-primary-hover hover:text-primary-foreground'
                                                                    : 'h-7 text-foreground transition-[background-color,color] duration-150 ease-out hover:bg-surface-hover hover:text-primary'
                                                            }
                                                        >
                                                            <Link
                                                                href={sub.href}
                                                                prefetch
                                                            >
                                                                <span>
                                                                    {sub.title}
                                                                </span>
                                                            </Link>
                                                        </SidebarMenuSubButton>
                                                    </SidebarMenuSubItem>
                                                );
                                            })}
                                        </SidebarMenuSub>
                                    </CollapsibleContent>
                                </SidebarMenuItem>
                            </Collapsible>
                        )}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            <SidebarSeparator className="mx-3 bg-sidebar-border" />

            <SidebarFooter className="p-2">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
