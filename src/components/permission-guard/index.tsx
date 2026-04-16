import { type RegisteredRouter, useNavigate, type ValidateNavigateOptions } from '@tanstack/react-router'
import type React from 'react'
import { useTranslation } from 'react-i18next'
import { RouteFeedbackLayout } from '@/components/route-feedback-layout'
import type { PermissionKey } from '@/types/permissions-types'
import { useCountdown } from '@/utils/use-countdown'
import { usePermissions } from '@/utils/use-permissions'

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

const AccessDeniedPage = ({ onReachingZero }: { onReachingZero: () => void }) => {
  const { t } = useTranslation()

  const { secondsRemaining } = useCountdown({
    initialCountInSeconds: 7,
    onReachingZero: onReachingZero,
  })

  return (
    <RouteFeedbackLayout
      title={t('Access denied')}
      description={t('Redirecting in {{seconds}} seconds', { seconds: Math.ceil(secondsRemaining) })}
      action={t('Back to home')}
    />
  )
}
