import { Link, useRouterState } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { AppBreadcrumbs } from '@/components/app-breadcrumbs'
import { AppLogo } from '@/components/app-logo'
import { ModeToggle } from '@/components/mode-toggle'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs'
import { usePageMeta } from '@/hooks/use-page-meta'
import { isSidebarNavActive, sidebarNavItems } from '@/lib/navigation'

type AppShellProps = {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const { title: pageTitle } = usePageMeta()
  const breadcrumbs = useBreadcrumbs()

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" variant="inset">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                render={<Link aria-label="DNS Manager" to="/" />}
                size="lg"
                tooltip="DNS Manager"
              >
                <AppLogo />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {sidebarNavItems.map((item) => (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      isActive={isSidebarNavActive(pathname, item.to)}
                      render={<Link to={item.to} />}
                      tooltip={item.label}
                    >
                      <item.icon className="size-4" />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-sm md:rounded-t-xl">
          <SidebarTrigger />
          <Separator className="mr-2 h-4" orientation="vertical" />
          <div className="flex min-w-0 flex-1 items-center">
            {breadcrumbs.length > 0 ? (
              <AppBreadcrumbs />
            ) : (
              <h1 className="truncate text-sm font-medium">{pageTitle}</h1>
            )}
          </div>
          <div className="ms-auto shrink-0">
            <ModeToggle />
          </div>
        </header>
        <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-x-hidden p-3 md:gap-5 md:p-5">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
