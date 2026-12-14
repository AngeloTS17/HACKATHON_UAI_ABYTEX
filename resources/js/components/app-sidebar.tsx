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
        <Sidebar
            collapsible="icon"
            variant="floating"
            className="p-3"
        >
            <SidebarHeader className="px-3 pt-4 pb-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarSeparator className="mx-3 my-1 bg-[#e2e8f0]" />

            <SidebarContent className="px-2 py-2">
                <SidebarGroup>
                    <SidebarGroupLabel className="px-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        General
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
                                                ? 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground data-[active=true]:bg-primary data-[active=true]:text-primary-foreground'
                                                : 'text-foreground hover:bg-accent hover:text-primary'
                                        }
                                    >
                                        <Link href={item.href} prefetch>
                                            <Icon className="size-4" />
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            );
                        })}
                    </SidebarMenu>
                </SidebarGroup>

                <SidebarGroup>
                    <SidebarGroupLabel className="px-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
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
                                        className="text-foreground hover:bg-accent hover:text-primary"
                                    >
                                        <GitBranch className="size-4" />
                                        <span>Integraciones</span>
                                        <ChevronDown
                                            className={`ml-auto size-4 transition-transform ${integrationsOpen ? 'rotate-180' : ''}`}
                                        />
                                    </SidebarMenuButton>
                                </CollapsibleTrigger>
                                <CollapsibleContent>
                                    <SidebarMenuSub className="border-l border-[#e2e8f0]">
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
                                                        ? 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground'
                                                        : 'text-foreground hover:bg-accent hover:text-primary'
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
                                            className="text-foreground hover:bg-accent hover:text-primary"
                                        >
                                            <Settings className="size-4" />
                                            <span>Administración</span>
                                            <ChevronDown
                                                className={`ml-auto size-4 transition-transform ${adminOpen ? 'rotate-180' : ''}`}
                                            />
                                        </SidebarMenuButton>
                                    </CollapsibleTrigger>
                                    <CollapsibleContent>
                                        <SidebarMenuSub className="border-l border-[#e2e8f0]">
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
                                                                    ? 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground'
                                                                    : 'text-foreground hover:bg-accent hover:text-primary'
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

            <SidebarSeparator className="mx-3 my-1 bg-[#e2e8f0]" />

            <SidebarFooter className="p-2">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
