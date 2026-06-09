import { Link } from '@tanstack/react-router'
import { CalendarRangeIcon, ChevronRightIcon, ShieldCheckIcon, Trash2Icon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/page-header'
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import { DeleteTripConfirmationDialog } from './_components/delete-trip-confirmation-dialog'
import type { useTripSettingsPageModel } from './page-model'

export const TripSettingsPageView = ({
  tripId,
  isAdmin,
  tripSummary,
  isDeleteDialogOpen,
  setIsDeleteDialogOpen,
  isDeletingTrip,
  deleteTrip,
}: ReturnType<typeof useTripSettingsPageModel>) => {
  const { t } = useTranslation()

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t('Trip settings')} />

      <main className="w-full max-w-4xl flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        <Link to="/trips/$tripId/settings/details" params={{ tripId }}>
          <Item variant="button" data-testid="trip-settings-details-link">
            <ItemMedia>
              <CalendarRangeIcon className="size-5" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{t('Trip informations')}</ItemTitle>
              <ItemDescription>{t('Edit the name, destination and dates')}</ItemDescription>
            </ItemContent>
            <ChevronRightIcon className="size-5 text-muted-foreground" />
          </Item>
        </Link>

        {isAdmin && (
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
        )}

        {isAdmin && (
          <Item variant="button" data-testid="trip-settings-delete-link" onClick={() => setIsDeleteDialogOpen(true)}>
            <ItemMedia>
              <Trash2Icon className="size-5 text-destructive" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle className="text-destructive">{t('Remove trip')}</ItemTitle>
              <ItemDescription>{t('Permanently delete this trip and all its data')}</ItemDescription>
            </ItemContent>
            <ChevronRightIcon className="size-5 text-muted-foreground" />
          </Item>
        )}
      </main>

      {isDeleteDialogOpen && (
        <DeleteTripConfirmationDialog
          tripName={tripSummary?.name ?? ''}
          isDeleting={isDeletingTrip}
          onConfirm={deleteTrip}
          onClose={() => setIsDeleteDialogOpen(false)}
        />
      )}
    </div>
  )
}
