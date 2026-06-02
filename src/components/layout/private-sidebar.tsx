import { Link, useLocation } from '@tanstack/react-router'
import {
  BackpackIcon,
  BanknoteArrowDownIcon,
  CalendarHeartIcon,
  ChevronLeftIcon,
  MapIcon,
  MenuIcon,
  SettingsIcon,
  UsersIcon,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { EzTripIcon } from '../eztrip-icon'
import { Button } from '../ui/button'
import { Separator } from '../ui/separator'

type SidebarProps = {
  defaultExpanded?: boolean
}

export const navItems = [
  { path: '', label: 'Trip', icon: MapIcon },
  { path: '/events', label: 'Events', icon: CalendarHeartIcon },
  { path: '/expenses', label: 'Expenses', icon: BanknoteArrowDownIcon },
  { path: '/packing-list', label: 'Packing list', icon: BackpackIcon },
  { path: '/participants', label: 'Participants', icon: UsersIcon },
  { path: '/settings', label: 'Settings', icon: SettingsIcon },
]

export function PrivateSidebar({ defaultExpanded = true }: SidebarProps) {
  const { t } = useTranslation()
  const location = useLocation()
  const [expanded, setExpanded] = useState(defaultExpanded)
  const prevPathRef = useRef(location.pathname)

  if (prevPathRef.current !== location.pathname) {
    prevPathRef.current = location.pathname
    if (!defaultExpanded) {
      setExpanded(false)
    }
  }

  const currentPath = location.pathname
  const tripId = extractTripId(currentPath)
  const isTripPage = !!tripId

  const handleNavClick = () => {
    if (!defaultExpanded) {
      setExpanded(false)
    }
  }

  return (
    <aside
      className={cn(
        'flex flex-col h-full bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-in-out overflow-hidden shrink-0',
        expanded ? 'w-70' : 'w-14',
      )}
    >
      <div className={cn('flex h-16 shrink-0 items-center', expanded ? 'px-4' : 'px-0')}>
        {expanded ? (
          <div className="flex items-center justify-between w-full">
            <Link to="/trips">
              <EzTripIcon className="h-8 w-auto" />
            </Link>
            {!defaultExpanded && (
              <Button size="icon" variant="ghost" onClick={() => setExpanded(false)}>
                <ChevronLeftIcon className="size-5" />
              </Button>
            )}
          </div>
        ) : (
          <Button size="icon" variant="ghost" onClick={() => setExpanded(true)} className="mx-auto">
            <MenuIcon className="size-5" />
          </Button>
        )}
      </div>

      <Separator />

      <div className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1">
        {isTripPage && (
          <nav className="flex flex-col gap-1 items-center md:items-stretch">
            {navItems.map(item => {
              const href = isTripPage ? `/trips/${tripId}${item.path}` : item.path
              const isActive =
                item.path === ''
                  ? currentPath === `/trips/${tripId}`
                  : currentPath.startsWith(`/trips/${tripId}${item.path}`)

              return expanded ? (
                <Link
                  key={item.path}
                  to={href}
                  onClick={handleNavClick}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground',
                  )}
                >
                  <item.icon className="size-5 shrink-0" />
                  <span className="truncate">{t(item.label)}</span>
                </Link>
              ) : (
                <Button
                  key={item.path}
                  asChild
                  size="icon"
                  variant="ghost"
                  className={cn(
                    'hover:bg-sidebar-accent/50 hover:text-sidebar-foreground',
                    isActive && 'bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent',
                  )}
                >
                  <Link to={href} onClick={handleNavClick}>
                    <item.icon className="size-5" />
                  </Link>
                </Button>
              )
            })}
          </nav>
        )}

        {expanded && isTripPage && <Separator className="bg-sidebar-border" />}

        {expanded && (
          <Link to="/trips">
            <Button type="button" variant="ghost" className="w-full justify-start">
              <ChevronLeftIcon className="size-5 shrink-0" />
              {t('All trips')}
            </Button>
          </Link>
        )}
      </div>
    </aside>
  )
}

export function extractTripId(pathname: string): string | undefined {
  const match = pathname.match(/\/trips\/([^/]+)/)
  return match?.[1]
}
