import { Outlet } from 'react-router'
import { AppHeader } from '@/components/AppHeader'

export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader />
      <Outlet />
    </div>
  )
}
