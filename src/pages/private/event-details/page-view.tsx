import { Link } from '@tanstack/react-router'
import { differenceInDays } from 'date-fns'
import {
  CalendarDaysIcon,
  ChevronDownIcon,
  LockKeyholeIcon,
  LogInIcon,
  LogOutIcon,
  MapPinIcon,
  PencilIcon,
  Trash2Icon,
  UsersIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { AppAvatar } from '@/components/avatar'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { useFormatCurrency } from '@/hooks/helpers/use-format-currency'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import { cn } from '@/lib/utils'
import { getEventTypeLabel, isKnownEventType } from '@/types/event-types'
import type { ExpenseSummary } from '@/types/expense-types'
import { CATEGORY_ICONS, DEFAULT_CATEGORY_ICON } from '@/utils/expense-category-icons'
import type { useEventDetailPageModel } from './page-model'

const costConfig: Record<string, { label: string; className: string }> = {
  low: {
    label: '$',
    className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400',
  },
  medium: {
    label: '$$',
    className: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400',
  },
  high: {
    label: '$$$',
    className: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400',
  },
}

export const EventDetailPageView = ({
  event,
  eventExpenses,
  participants,
  canManage,
  isCurrentUserParticipant,
  isLoading,
  deleteEvent,
  isDeleting,
  joinEvent,
  leaveEvent,
  isJoiningEvent,
  isLeavingEvent,
  isParticipantsExpanded,
  setIsParticipantsExpanded,
  isExpensesExpanded,
  setIsExpensesExpanded,
  totalExpenses,
}: ReturnType<typeof useEventDetailPageModel>) => {
  const { t } = useTranslation()
  const { formatDate } = useFormatDate()
  const formatCurrency = useFormatCurrency()

  if (isLoading || !event) {
    return (
      <div className="w-full h-full flex flex-col">
        <PageHeader title={t('Event details')} />
        <div className="flex-1 flex items-center justify-center">
          <Spinner className="size-6" />
        </div>
      </div>
    )
  }

  const isPast = event.status === 'past'
  const isOngoing = event.status === 'ongoing'
  const isSelfActionPending = isJoiningEvent || isLeavingEvent

  const cost = costConfig?.[event.metadata?.avgCost]

  const rawEventType = event.metadata?.activityType
  const eventTypeLabel = rawEventType
    ? isKnownEventType(rawEventType)
      ? t(getEventTypeLabel(rawEventType))
      : rawEventType
    : null

  const eventParticipants = participants.filter(p => event.participantsIds.includes(p.userId))

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t('Event')} />

      <main className="w-full max-w-4xl flex-1 overflow-y-auto p-4 flex flex-col gap-4 scrollbar-hidden">
        {/* ── Hero Card ── */}
        <section className="bg-card rounded-lg border p-4 shadow-sm flex flex-col gap-3">
          <h2 className="text-xl font-semibold leading-snug wrap-break-word">{event.name}</h2>

          <div className="flex items-start gap-2">
            <CalendarDaysIcon className="size-5 shrink-0 mt-0.5 text-muted-foreground" />
            <span className="text-sm wrap-break-word">
              {formatDate(event.startAt, 'PPP')} &middot; {formatDate(event.startAt, 'p')}
              {event.endAt && ` - ${formatDate(event.endAt, 'p')}`}
            </span>
          </div>

          {event.address && (
            <div className="flex items-start gap-2">
              <MapPinIcon className="size-5 shrink-0 mt-0.5 text-muted-foreground" />
              <span className="text-sm wrap-break-word">{event.address}</span>
            </div>
          )}

          {event.description && (
            <p className="text-sm leading-relaxed wrap-break-word text-muted-foreground">{event.description}</p>
          )}

          {!isPast && (
            <div className="flex justify-end pt-1">
              {isCurrentUserParticipant ? (
                <Button variant="outline" size="sm" disabled={isSelfActionPending} onClick={() => leaveEvent()}>
                  <LogOutIcon className="size-4" />
                  {t('Leave event')}
                </Button>
              ) : (
                <Button variant="outline" size="sm" disabled={isSelfActionPending} onClick={() => joinEvent()}>
                  <LogInIcon className="size-4" />
                  {t('Join event')}
                </Button>
              )}
            </div>
          )}
        </section>

        {/* ── Metadata Card ── */}
        {(isOngoing || isPast || eventTypeLabel || cost) && (
          <section className="bg-card rounded-lg border p-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              {isOngoing && <Badge variant="default">{t('Happening now')}</Badge>}
              {isPast && <Badge variant="secondary">{t('Past')}</Badge>}
              {eventTypeLabel && <Badge variant="outline">{eventTypeLabel}</Badge>}
              {cost && (
                <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', cost.className)}>{cost.label}</span>
              )}
            </div>
          </section>
        )}

        {/* ── Participants Card ── */}
        {eventParticipants.length > 0 && (
          <section className="bg-card rounded-lg border p-4 shadow-sm">
            <button
              type="button"
              className="w-full flex items-center justify-between gap-4"
              onClick={() => setIsParticipantsExpanded(prev => !prev)}
            >
              <span className="text-base font-medium">
                {t('Participants')} ({eventParticipants.length})
              </span>
              <ChevronDownIcon className={cn('size-5 transition-transform', isParticipantsExpanded && 'rotate-180')} />
            </button>

            {isParticipantsExpanded && (
              <div className="flex flex-col gap-1 mt-3">
                {eventParticipants.map(p => (
                  <div key={p.userId} className="flex items-center gap-2 py-1">
                    <AppAvatar avatar={p.avatar} size="sm" alt={p.name} className="shrink-0" />
                    <span className="truncate text-sm">{p.name}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ── Expenses Card ── */}
        {eventExpenses.length > 0 && (
          <section className="bg-card rounded-lg border p-4 shadow-sm">
            <button
              type="button"
              className="w-full flex items-center justify-between gap-4"
              onClick={() => setIsExpensesExpanded(prev => !prev)}
            >
              <span className="text-base font-medium">
                {t('Expenses')} ({eventExpenses.length}) &bull;{' '}
                {formatCurrency(totalExpenses, eventExpenses[0]?.currency ?? 'BRL')}
              </span>
              <ChevronDownIcon className={cn('size-5 transition-transform', isExpensesExpanded && 'rotate-180')} />
            </button>

            {isExpensesExpanded && (
              <div className="flex flex-col gap-2 mt-3">
                {eventExpenses.map(expense => (
                  <ExpenseItem key={expense.id} expense={expense} />
                ))}
              </div>
            )}
          </section>
        )}

        {canManage && (
          <>
            <Link
              to="/trips/$tripId/events/$eventId/edit"
              from="/trips/$tripId/events/$eventId"
              className="fixed bottom-22 right-5"
            >
              <Button
                type="button"
                variant="secondary"
                size="icon-xl"
                className="shrink-0 shadow-xl"
                data-testid="plan-trip-button"
              >
                <PencilIcon className="shrink-0" />
              </Button>
            </Link>

            <Dialog>
              <DialogTrigger asChild>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon-xl"
                  className="fixed bottom-5 right-5 shrink-0 shadow-xl"
                  disabled={isDeleting}
                  data-testid="plan-trip-button"
                >
                  <Trash2Icon className="shrink-0" />
                </Button>
              </DialogTrigger>

              <DialogContent showCloseButton={false}>
                <DialogHeader>
                  <DialogTitle>{t('Delete event')}</DialogTitle>
                </DialogHeader>

                <DialogDescription>{t('Are you sure you want to delete this event?')}</DialogDescription>

                <DialogFooter>
                  <Button variant="destructive" onClick={() => deleteEvent()} disabled={isDeleting}>
                    {t('Delete')}
                  </Button>

                  <DialogClose asChild>
                    <Button variant="outline" disabled={isDeleting}>
                      {t('Cancel')}
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </>
        )}
      </main>
    </div>
  )
}

const ExpenseItem = ({ expense }: { expense: ExpenseSummary }) => {
  const Icon = CATEGORY_ICONS[expense.category]?.icon ?? DEFAULT_CATEGORY_ICON
  const { formatDate } = useFormatDate()
  const formatCurrency = useFormatCurrency()

  return (
    <div className="w-full p-3 flex items-center gap-3 bg-card rounded-lg border text-left hover:bg-card/80 transition-colors">
      <div className="p-2.5 bg-secondary rounded-full shrink-0">
        <Icon className="size-5 text-primary" />
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        <span className="text-sm truncate">{expense.title}</span>
        <span className="text-xs text-muted-foreground">
          {formatDate(
            new Date(expense.createdAt),
            differenceInDays(new Date(), new Date(expense.createdAt)) > 7 ? 'P' : 'EEEE, HH:mm',
          )}
        </span>
      </div>

      <div className="flex flex-col items-end gap-1 shrink-0">
        <span className="text-sm font-semibold">{formatCurrency(expense.totalAmount, expense.currency)}</span>
        <div className="flex items-center gap-1 text-muted-foreground">
          {expense.isPrivate && <LockKeyholeIcon className="size-4" />}
          <div className="flex items-center gap-0.5">
            <UsersIcon className="size-4" />
            <span className="text-xs">{expense.participantsCount}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
