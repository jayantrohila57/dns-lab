import { QueryClientProvider } from '@tanstack/react-query'
import { createRootRoute, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { AppShell } from '@/components/app-shell'
import { ThemeProvider } from '@/components/theme-provider'
import { queryClient } from '@/lib/query-client'
import { NotFoundPage } from '@/pages/not-found/not-found-page'

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFoundPage,
})

function RootLayout() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <AppShell>
          <Outlet />
        </AppShell>
        {import.meta.env.DEV ? <TanStackRouterDevtools position="bottom-right" /> : null}
      </QueryClientProvider>
    </ThemeProvider>
  )
}
