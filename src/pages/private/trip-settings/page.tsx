import { Link, useParams } from '@tanstack/react-router'
import { CalendarRangeIcon, ChevronRightIcon, ShieldCheckIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/page-header'
import { PermissionGuard } from '@/components/permission-guard'
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'

export const TripSettingsPage = () => {
  const { t } = useTranslation()
  const { tripId } = useParams({ from: '/private/trips/$tripId/settings' })

  return (
    <PermissionGuard
      tripId={tripId}
      requiredPermission="TripSettings.Manage"
      redirectTo={`/trips/${tripId}`}
      title={t('Access denied')}
      description={t('You no longer have permission to manage this trip.')}
      action={t('Back to trip')}
    >
      <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
        <PageHeader title={t('Trip settings')} />

        <main className="w-full flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          <Link to="/trips/$tripId/settings/details" params={{ tripId }}>
            <Item variant="button" data-testid="trip-settings-details-link">
              <ItemMedia>
                <CalendarRangeIcon className="size-5" />
              </ItemMedia>

              <ItemContent>
                <ItemTitle>{t('Trip details')}</ItemTitle>
                <ItemDescription>{t('Edit the name, destination and dates')}</ItemDescription>
              </ItemContent>

              <ChevronRightIcon className="size-5 text-muted-foreground" />
            </Item>
          </Link>

          <Link to="/trips/$tripId/settings/permissions" params={{ tripId }}>
            <Item variant="button" data-testid="trip-settings-permissions-link">
              <ItemMedia>
                <ShieldCheckIcon className="size-5" />
              </ItemMedia>

              <ItemContent>
                <ItemTitle>{t('Trip permissions')}</ItemTitle>

                <ItemDescription>
                  {t('Define the default permissions for current and future participants')}
                </ItemDescription>
              </ItemContent>

              <ChevronRightIcon className="size-5 text-muted-foreground" />
            </Item>
          </Link>
        </main>
      </div>
    </PermissionGuard>
  )
}
