import { BackpackIcon, BanknoteArrowDownIcon, CalendarClockIcon, CheckCheckIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useFormatCurrency } from '@/hooks/helpers/use-format-currency'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import type { EventSummary } from '@/types/event-types'
import type { ExpenseSummary } from '@/types/expense-types'
import type { useTripPageModel } from '../page-model'

type TripFeedHeroCardProps = {
  variant: ReturnType<typeof useTripPageModel>['dynamicFeedHeroVariant']
  nextEvent: EventSummary | null
  lastEvent: EventSummary | null
  latestExpense: ExpenseSummary | null
  checkedCount: number
  totalCount: number
  canAddEvent: boolean
  canAddExpense: boolean
  onOpenEvents: () => void
  onOpenExpenses: () => void
  onOpenPackingList: () => void
  onAddExpense: () => void
  onAddEvent: () => void
  onGenerateEvents: () => Promise<void>
  isGeneratingEvents: boolean
}

export const TripFeedHeroCard = ({
  variant,
  nextEvent,
  lastEvent,
  latestExpense,
  checkedCount,
  totalCount,
  canAddEvent,
  canAddExpense,
  onOpenEvents,
  onOpenExpenses,
  onOpenPackingList,
  onAddExpense,
  onAddEvent,
  onGenerateEvents,
  isGeneratingEvents,
}: TripFeedHeroCardProps) => {
  const { t } = useTranslation()
  const { formatDate } = useFormatDate()
  const formatCurrency = useFormatCurrency()

  const heroContent = (() => {
    switch (variant) {
      case 'event-upcoming':
        return {
          title: nextEvent ? `${t('Next event')}: ${nextEvent.name}` : t('Next event'),
          description: nextEvent
            ? t('Your next planned moment starts {{date}} at {{time}}.', {
                date: formatDate(nextEvent.startAt, 'PPP'),
                time: formatDate(nextEvent.startAt, 'p'),
              })
            : t('Open events'),
          icon: CalendarClockIcon,
          primaryAction: { label: t('Open events'), onClick: onOpenEvents },
          secondaryAction: canAddEvent ? { label: t('Add event'), onClick: onAddEvent } : undefined,
        }
      case 'packing-empty':
        return {
          title: t('Start your packing checklist'),
          description: t('Start your checklist before the trip begins.'),
          icon: BackpackIcon,
          primaryAction: { label: t('Open packing list'), onClick: onOpenPackingList },
        }
      case 'packing-progress':
        return {
          title: t('Packing progress'),
          description: t('You already have {{count}}/{{total}} items packed.', {
            count: checkedCount,
            total: totalCount,
          }),
          icon: BackpackIcon,
          primaryAction: { label: t('Open packing list'), onClick: onOpenPackingList },
        }
      case 'packing-complete':
        return {
          title: t('Checklist complete'),
          description: t('Your packing checklist is complete.'),
          icon: CheckCheckIcon,
          primaryAction: { label: t('Open packing list'), onClick: onOpenPackingList },
        }
      case 'expense-empty':
        return {
          title: t('Track your trip spending'),
          description: t('No expenses yet. Register the first one to start tracking the budget.'),
          icon: BanknoteArrowDownIcon,
          primaryAction: {
            label: canAddExpense ? t('Add expense') : t('Open expenses'),
            onClick: canAddExpense ? onAddExpense : onOpenExpenses,
          },
        }
      case 'expense-latest':
        return {
          title: latestExpense ? `${t('Latest expense')}: ${latestExpense.title}` : t('Latest expense'),
          description: latestExpense
            ? `${formatCurrency(latestExpense.totalAmount, latestExpense.currency)} - ${latestExpense.category}`
            : t('Track the latest spending from this trip.'),
          icon: BanknoteArrowDownIcon,
          primaryAction: {
            label: canAddExpense ? t('Add expense') : t('Open expenses'),
            onClick: canAddExpense ? onAddExpense : onOpenExpenses,
          },
          secondaryAction: canAddExpense ? { label: t('Open expenses'), onClick: onOpenExpenses } : undefined,
        }
      case 'event-latest':
        return {
          title: lastEvent ? `${t('Latest event')}: ${lastEvent.name}` : t('Latest event'),
          description: lastEvent
            ? t('The latest planned event was {{date}} at {{time}}.', {
                date: formatDate(lastEvent.startAt, 'PPP'),
                time: formatDate(lastEvent.startAt, 'p'),
              })
            : t('Open events'),
          icon: CalendarClockIcon,
          primaryAction: { label: t('Open events'), onClick: onOpenEvents },
          secondaryAction: canAddEvent ? { label: t('Add event'), onClick: onAddEvent } : undefined,
        }
      default:
        return {
          title: t('Shape your itinerary'),
          description: t('No events planned yet for this trip.'),
          icon: CalendarClockIcon,
          primaryAction: {
            label: canAddEvent ? t('Add event') : t('Open events'),
            onClick: canAddEvent ? onAddEvent : onOpenEvents,
          },
          secondaryAction: canAddEvent
            ? {
                label: isGeneratingEvents ? t('Generating...') : t('Generate with AI'),
                onClick: onGenerateEvents,
                disabled: isGeneratingEvents,
              }
            : undefined,
        }
    }
  })()

  const HeroIcon = heroContent.icon

  return (
    <section
      className="w-full rounded-2xl bg-[radial-gradient(circle_at_center,#8c5cff22_5%,#0f0f1a_70%)] p-4 shadow-sm"
      data-testid="trip-feed-hero"
      data-hero-variant={variant}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <Badge data-testid="trip-feed-hero-tag" variant="outline">
            {t("What's next")}?
          </Badge>

          <h3 className="text-base font-semibold leading-tight" data-testid="trip-feed-hero-title">
            {heroContent.title}
          </h3>

          <p className="text-sm text-muted-foreground" data-testid="trip-feed-hero-description">
            {heroContent.description}
          </p>
        </div>

        <div className="rounded-full bg-secondary p-3">
          <HeroIcon className="size-5 text-primary" />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          onClick={heroContent.primaryAction.onClick}
          data-testid="trip-feed-hero-primary-action"
        >
          {heroContent.primaryAction.label}
        </Button>

        {heroContent.secondaryAction ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={heroContent.secondaryAction.onClick}
            disabled={heroContent.secondaryAction.disabled}
            data-testid="trip-feed-hero-secondary-action"
          >
            {heroContent.secondaryAction.label}
          </Button>
        ) : null}
      </div>
    </section>
  )
}
