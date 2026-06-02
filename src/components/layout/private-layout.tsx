import { Outlet, useLocation } from '@tanstack/react-router'
import { useMediaQuery } from '@/hooks/helpers/use-media-query'
import { PrivateSidebar } from './private-sidebar'

export function PrivateLayout() {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const isMobile = useMediaQuery('(max-width: 767px)')
  const location = useLocation()

  const hideSidebarPaths = ['/trips', '/trips/', '/trips/create']
  const isHideSidebar = hideSidebarPaths.includes(location.pathname)

  const showSidebar = !isHideSidebar && !isMobile

  return (
    <div className="flex h-dvh overflow-hidden">
      {showSidebar && <PrivateSidebar key={String(isDesktop)} defaultExpanded={isDesktop} />}
      <main className="flex-1 min-w-0 flex flex-col h-dvh overflow-hidden">
        <Outlet />
      </main>
    </div>
  )
}
