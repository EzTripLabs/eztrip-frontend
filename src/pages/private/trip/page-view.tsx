import { useNavigate } from '@tanstack/react-router'
import { BackpackIcon, BanknoteArrowDownIcon, CalendarClockIcon, CheckCheckIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/page-header'
import { UserSettingsSheet } from '@/components/user-settings-sheet'
import { useFormatCurrency } from '@/hooks/helpers/use-format-currency'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import { usePermissions } from '@/hooks/helpers/use-permissions'
import type { EventSummary } from '@/types/event-types'
import { NavShortcuts } from './_components/nav-shortcuts'
import { TripFeedCard } from './_components/trip-feed-card'
import { TripFeedHeroCard } from './_components/trip-feed-hero-card'
import { TripOverviewCard } from './_components/trip-overview-card'
import { TripPageLoading } from './_components/trip-page-loading'
import type { useTripPageModel } from './page-model'

type FeedCardKey = 'event' | 'expense' | 'packing'

export const TripPageView = ({
  userSummary,
  tripSummary,
  isTripLoading,
  dynamicFeedHeroVariant,
  nextEvent,
  lastEvent,
  latestExpense,
  packingSummary,
  remainingTimeLabel,
  changeLanguage,
  logout,
}: ReturnType<typeof useTripPageModel>) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { formatDate } = useFormatDate()
  const formatCurrency = useFormatCurrency()
  const { isAdmin, hasPermission } = usePermissions({ tripId: tripSummary?.id ?? '' })

  if (isTripLoading) {
    return <TripPageLoading />
  }

  if (!tripSummary) {
    navigate({ to: '/trips/$tripId/not-found', params: params => params, from: '/trips/$tripId' })
    return
  }

  const canAddEvent = hasPermission('Events.Add')
  const canAddExpense = hasPermission('Expenses.Add')
  const canAccessSettings = isAdmin || hasPermission('Trip.Edit')
  const periodDisplayText = `${formatDate(tripSummary.startAt)} - ${formatDate(tripSummary.endAt)}`
  const hiddenFeedCardKey = getHiddenFeedCardKey(dynamicFeedHeroVariant)

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader
        rightComponent={
          <UserSettingsSheet
            userSummary={userSummary}
            changeLanguage={language => changeLanguage({ language })}
            logout={logout}
          />
        }
      />

      <main
        className="w-full flex-1 overflow-y-auto max-w-4xl mx-auto scrollbar-hidden"
        data-testid="trip-dynamic-feed"
      >
        <TripOverviewCard
          tripSummary={tripSummary}
          periodDisplayText={periodDisplayText}
          remainingTimeLabel={remainingTimeLabel}
        />

        <NavShortcuts canAccessSettings={canAccessSettings} />

        <section className="w-full px-4 pt-2 pb-4">
          <TripFeedHeroCard
            variant={dynamicFeedHeroVariant}
            nextEvent={nextEvent}
            lastEvent={lastEvent}
            latestExpense={latestExpense}
            checkedCount={packingSummary.checkedCount}
            totalCount={packingSummary.totalCount}
            canAddEvent={canAddEvent}
            canAddExpense={canAddExpense}
            onOpenEvents={() => navigate({ to: '/trips/$tripId/events', params: { tripId: tripSummary.id } })}
            onOpenExpenses={() => navigate({ to: '/trips/$tripId/expenses', params: { tripId: tripSummary.id } })}
            onOpenPackingList={() =>
              navigate({
                to: '/trips/$tripId/packing-list',
                params: { tripId: tripSummary.id },
              })
            }
            onAddExpense={() =>
              navigate({
                to: '/trips/$tripId/expenses/add',
                params: { tripId: tripSummary.id },
              })
            }
            onAddEvent={() =>
              navigate({
                to: '/trips/$tripId/events',
                params: { tripId: tripSummary.id },
                search: { drawer: 'add' },
              })
            }
            onOpenGenerateEvents={() =>
              navigate({
                to: '/trips/$tripId/events',
                params: { tripId: tripSummary.id },
                search: { drawer: 'generate' },
              })
            }
          />
        </section>

        <section className="w-full px-4 pb-6">
          <div className="grid gap-3" data-testid="trip-feed-cards">
            {hiddenFeedCardKey !== 'event' ? (
              <TripFeedCard
                testId="trip-feed-card-event"
                state={nextEvent ? 'upcoming' : lastEvent ? 'latest' : 'empty'}
                icon={CalendarClockIcon}
                label={nextEvent ? t('Next event') : lastEvent ? t('Latest event') : t('Events')}
                title={nextEvent?.name ?? lastEvent?.name ?? t('No event yet')}
                description={
                  nextEvent
                    ? t('Your next planned moment starts {{date}} at {{time}}.', {
                        date: formatDate(nextEvent.startAt, 'PPP'),
                        time: formatDate(nextEvent.startAt, 'p'),
                      })
                    : lastEvent
                      ? t('The latest planned event was {{date}} at {{time}}.', {
                          date: formatDate(lastEvent.startAt, 'PPP'),
                          time: formatDate(lastEvent.startAt, 'p'),
                        })
                      : t('Generate an event with AI or add places manually to start planning your trip.')
                }
                meta={
                  nextEvent || lastEvent ? formatEventMeta(nextEvent ?? lastEvent, formatDate) : t('No upcoming events')
                }
                primaryAction={{
                  label: !nextEvent && !lastEvent && canAddEvent ? t('Add event') : t('Open events'),
                  onClick: () =>
                    navigate({
                      to: '/trips/$tripId/events',
                      params: { tripId: tripSummary.id },
                      // Em "Add event" abre o drawer de adicionar; nos demais casos só navega.
                      search: !nextEvent && !lastEvent && canAddEvent ? { drawer: 'add' } : {},
                    }),
                  testId: 'trip-feed-card-event-primary-action',
                }}
                secondaryAction={
                  !nextEvent && !lastEvent && canAddEvent
                    ? {
                        label: t('Generate with AI'),
                        onClick: () =>
                          navigate({
                            to: '/trips/$tripId/events',
                            params: { tripId: tripSummary.id },
                            search: { drawer: 'generate' },
                          }),
                        testId: 'trip-feed-card-event-secondary-action',
                      }
                    : undefined
                }
              />
            ) : null}

            {hiddenFeedCardKey !== 'expense' ? (
              <TripFeedCard
                testId="trip-feed-card-expense"
                state={latestExpense ? 'latest' : 'empty'}
                icon={BanknoteArrowDownIcon}
                label={latestExpense ? t('Latest expense') : t('Expenses')}
                title={latestExpense?.title ?? t('No expenses registered yet')}
                description={
                  latestExpense
                    ? t('The latest expense was created on {{date}}.', {
                        date: formatDate(latestExpense.createdAt, 'PPP'),
                      })
                    : t('No expenses yet. Register the first one to start tracking the budget.')
                }
                meta={
                  latestExpense
                    ? `${formatCurrency(latestExpense.totalAmount, latestExpense.currency)} - ${latestExpense.category}`
                    : t('Track the latest spending from this trip.')
                }
                primaryAction={{
                  label: canAddExpense ? t('Add expense') : t('Open expenses'),
                  onClick: () =>
                    navigate({
                      to: canAddExpense ? '/trips/$tripId/expenses/add' : '/trips/$tripId/expenses',
                      params: { tripId: tripSummary.id },
                    }),
                  testId: 'trip-feed-card-expense-primary-action',
                }}
                secondaryAction={
                  latestExpense && canAddExpense
                    ? {
                        label: t('Open expenses'),
                        onClick: () =>
                          navigate({
                            to: '/trips/$tripId/expenses',
                            params: { tripId: tripSummary.id },
                          }),
                        testId: 'trip-feed-card-expense-secondary-action',
                      }
                    : undefined
                }
              />
            ) : null}

            {hiddenFeedCardKey !== 'packing' ? (
              <TripFeedCard
                testId="trip-feed-card-packing"
                state={packingSummary.isCompleted ? 'complete' : packingSummary.hasStarted ? 'progress' : 'empty'}
                icon={packingSummary.isCompleted ? CheckCheckIcon : BackpackIcon}
                label={
                  packingSummary.isCompleted
                    ? t('Checklist complete')
                    : packingSummary.hasStarted
                      ? t('Packing progress')
                      : t('Packing list')
                }
                title={
                  packingSummary.isCompleted
                    ? t('Your packing checklist is complete.')
                    : packingSummary.hasStarted
                      ? t('{{checkedCount}}/{{totalCount}} items packed', {
                          checkedCount: packingSummary.checkedCount,
                          totalCount: packingSummary.totalCount,
                        })
                      : t('Start your packing checklist')
                }
                description={
                  packingSummary.isCompleted
                    ? t('Everything packed')
                    : packingSummary.hasStarted
                      ? t('You already have {{count}}/{{total}} items packed.', {
                          count: packingSummary.checkedCount,
                          total: packingSummary.totalCount,
                        })
                      : t('Add your first category to organize what you need for the trip')
                }
                meta={
                  packingSummary.isCompleted
                    ? remainingTimeLabel
                    : packingSummary.hasStarted
                      ? t('{{count}} items left', {
                          count: packingSummary.remainingCount,
                        })
                      : t('Open packing list')
                }
                primaryAction={{
                  label: packingSummary.hasStarted ? t('Open packing list') : t('Create first category'),
                  onClick: () =>
                    navigate({
                      to: '/trips/$tripId/packing-list',
                      params: { tripId: tripSummary.id },
                    }),
                  testId: 'trip-feed-card-packing-primary-action',
                }}
              />
            ) : null}
          </div>
        </section>
      </main>
    </div>
  )
}

const formatEventMeta = (event: EventSummary | null, formatDate: ReturnType<typeof useFormatDate>['formatDate']) => {
  if (!event) {
    return ''
  }

  const timeRange = event.endAt
    ? `${formatDate(event.startAt, 'p')} - ${formatDate(event.endAt, 'p')}`
    : formatDate(event.startAt, 'p')

  return event.address ? `${timeRange} - ${event.address}` : timeRange
}

const getHiddenFeedCardKey = (
  heroVariant: ReturnType<typeof useTripPageModel>['dynamicFeedHeroVariant'],
): FeedCardKey => {
  switch (heroVariant) {
    case 'event-upcoming':
    case 'event-empty':
    case 'event-latest':
      return 'event'
    case 'expense-empty':
    case 'expense-latest':
      return 'expense'
    case 'packing-empty':
    case 'packing-progress':
    case 'packing-complete':
      return 'packing'
    default:
      return 'event'
  }
}
