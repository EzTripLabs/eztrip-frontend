import { type RegisteredRouter, useNavigate, type ValidateNavigateOptions } from '@tanstack/react-router'
import type React from 'react'
import { usePermissions } from '@/hooks/helpers/use-permissions'
import { AccessDeniedPage } from '@/pages/access-denied/page'
import type { PermissionKey } from '@/types/permissions-types'

export const PermissionGuard = <TOptions, TRouter extends RegisteredRouter = RegisteredRouter>({
  tripId,
  requiredPermission,
  redirectOptions,
  children,
}: {
  tripId: string
  requiredPermission?: PermissionKey
  redirectOptions: ValidateNavigateOptions<TRouter, TOptions>
  children: React.ReactNode
}) => {
  const navigate = useNavigate()
  const { hasPermission, isAdmin } = usePermissions({ tripId })

  const allowed = isAdmin || (requiredPermission && hasPermission(requiredPermission))

  if (!allowed) {
    return <AccessDeniedPage onReachingZero={() => navigate(redirectOptions)} />
  }

  return <>{children}</>
}
