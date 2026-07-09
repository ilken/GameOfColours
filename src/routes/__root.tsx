import { createRootRoute, Outlet } from '@tanstack/react-router'

import { NavBar } from '@/components/layout/NavBar'

export const Route = createRootRoute({
  component: RootLayout,
})

function RootLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-void pb-20 sm:pb-0">
      <NavBar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
