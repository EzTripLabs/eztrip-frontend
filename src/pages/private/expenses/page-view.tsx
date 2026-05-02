import { differenceInDays } from 'date-fns'
import { useNavigate } from '@tanstack/react-router'
import {
  BanknoteArrowDownIcon,
  BusIcon,
  CalendarHeartIcon,
  CircleDollarSignIcon,
  CirclePlusIcon,
  HomeIcon,
  LinkIcon,
  PencilIcon,
  ShoppingBagIcon,
  TicketIcon,
  Trash2Icon,
  UsersIcon,
  UtensilsIcon,
} from 'lucide-react'
import type React from 'react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Label, Pie, PieChart } from 'recharts'
import { PageHeader } from '@/components/page-header'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { type ChartConfig, ChartContainer } from '@/components/ui/chart'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import type { EventSummary } from '@/types/event-types'
import type { ExpenseSummary } from '@/types/expense-types'
import type { ParticipantSummary } from '@/types/participant-types'
import { resolveMediaUrl } from '@/utils/resolve-media-url'
import type { useExpensesPageModel } from './page-model'

const CATEGORY_ICONS: Record<string, { icon: React.ElementType; label: string }> = {
  Transport: { icon: BusIcon, label: 'Transport' },
  Food: { icon: UtensilsIcon, label: 'Food' },
  Accommodation: { icon: HomeIcon, label: 'Accommodation' },
  Shopping: { icon: ShoppingBagIcon, label: 'Shopping' },
  Entertainment: { icon: TicketIcon, label: 'Entertainment' },
  Other: { icon: CircleDollarSignIcon, label: 'Other' },
}

const categoryColors: Record<string, string> = {
  Food: 'oklch(0.72 0.18 140)',
  Transport: 'oklch(0.65 0.22 265)',
  Accommodation: 'oklch(0.68 0.20 50)',
  Shopping: 'oklch(0.62 0.22 10)',
  Entertainment: 'oklch(0.70 0.20 310)',
  Other: 'oklch(0.66 0.18 200)',
}

const fallbackColor = 'oklch(0.66 0.18 200)'

const CURRENCY_LOCALE_MAP: Record<string, string> = {
  BRL: 'pt-BR',
  USD: 'en-US',
  EUR: 'en-US',
}

const formatCurrency = (amount: number, currency: string) => {
  const locale = CURRENCY_LOCALE_MAP[currency] ?? 'en-US'
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount)
}

export const ExpensesPageView = ({
  tripSummary,
  isExpensesLoading,
  canAddExpense,
  canManageExpense,
  expenses,
  filter,
  setFilter,
  currencyGroups,
  openAddExpense,
  expenseToDelete,
  setExpenseToDelete,
  handleDeleteExpense,
  isDeletingExpense,
  openEditExpense,
  selectedExpense,
  setSelectedExpenseId,
  availableEvents,
  participants,
}: ReturnType<typeof useExpensesPageModel>) => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  if (isExpensesLoading) {
    return <ExpensesPageLoading />
  }

  if (!tripSummary) {
    navigate({ to: '/trips/$tripId/not-found', params: params => params, from: '/trips/$tripId/expenses' })
    return
  }

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t('Expenses')} />

      {expenses.length === 0 && filter === 'all' ? (
        <main className="flex-1 w-full p-4 flex flex-col items-center justify-center gap-5">
          <div className="size-55 flex items-center justify-center bg-muted rounded-full">
            <BanknoteArrowDownIcon className="size-27.5 text-muted-foreground stroke-1 shrink-0" />
          </div>

          <p className="text-base text-muted-foreground text-center">{t('No expenses registered yet')}</p>

          {canAddExpense && (
            <div className="w-75 flex flex-col gap-3">
              <Button type="button" className="w-full" onClick={openAddExpense}>
                <CirclePlusIcon className="size-4" />
                {t('Add expense')}
              </Button>
            </div>
          )}
        </main>
      ) : (
        <main className="flex-1 w-full flex flex-col overflow-y-hidden">
          <section className="flex-1 w-full px-4 flex flex-col gap-3 overflow-y-auto">
            <div className="pt-4 flex flex-col gap-3">
              {currencyGroups.map(group => (
                <ExpensesDonutChart
                  key={group.currency}
                  categoryTotals={group.categoryTotals}
                  totalAmount={group.totalAmount}
                  currency={group.currency}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant={filter === 'all' ? 'default' : 'outline'}
                size="sm"
                className="rounded-full"
                onClick={() => setFilter('all')}
              >
                {t('All expenses')}
              </Button>

              <Button
                variant={filter === 'mine' ? 'default' : 'outline'}
                size="sm"
                className="rounded-full"
                onClick={() => setFilter('mine')}
              >
                {t('My expenses')}
              </Button>
            </div>

            <div className="flex flex-col gap-2 pb-2">
              {expenses.length === 0 ? (
                <p className="py-8 text-sm text-muted-foreground text-center">{t('No expenses found')}</p>
              ) : (
                expenses.map(expense => (
                  <ExpenseItem
                    key={expense.id}
                    expense={expense}
                    hasRelatedEvent={hasRelatedEvent(expense, availableEvents)}
                    onClick={() => setSelectedExpenseId(expense.id)}
                  />
                ))
              )}
            </div>
          </section>

          {canAddExpense && (
            <section className="w-full p-4">
              <div className="flex flex-col gap-3">
                <Button type="button" className="w-full" onClick={openAddExpense}>
                  <CirclePlusIcon className="size-4" />
                  {t('Add expense')}
                </Button>
              </div>
            </section>
          )}
        </main>
      )}

      <ExpenseDetailDialog
        expense={selectedExpense}
        participants={participants}
        relatedEventName={selectedExpense ? getRelatedEventName(selectedExpense, availableEvents) : null}
        onClose={() => setSelectedExpenseId(null)}
        onEdit={() => {
          if (selectedExpense) {
            setSelectedExpenseId(null)
            openEditExpense(selectedExpense.id)
          }
        }}
        onDelete={() => {
          if (selectedExpense) {
            setSelectedExpenseId(null)
            setExpenseToDelete(selectedExpense.id)
          }
        }}
        canManage={selectedExpense ? canManageExpense(selectedExpense.paidByUserId) : false}
      />

      <DeleteExpenseDialog
        open={expenseToDelete !== null}
        onClose={() => setExpenseToDelete(null)}
        onConfirm={handleDeleteExpense}
        isDeleting={isDeletingExpense}
      />
    </div>
  )
}

const getRelatedEventName = (expense: ExpenseSummary, events: EventSummary[]) => {
  if (expense.event?.name) {
    return expense.event.name
  }

  const expenseEventId = expense.eventId ?? expense.event?.id

  if (!expenseEventId) {
    return null
  }

  return events.find(event => event.id === expenseEventId)?.name ?? null
}

const hasRelatedEvent = (expense: ExpenseSummary, events: EventSummary[]) =>
  getRelatedEventName(expense, events) !== null

const DeleteExpenseDialog = ({
  open,
  onClose,
  onConfirm,
  isDeleting,
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  isDeleting: boolean
}) => {
  const { t } = useTranslation()

  return (
    <Dialog open={open} onOpenChange={open => !open && onClose()}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{t('Delete expense')}</DialogTitle>
        </DialogHeader>
        <p className="text-sm">{t('Are you sure you want to delete this expense? This action cannot be undone.')}</p>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isDeleting}>
            {t('Cancel')}
          </Button>
          <Button variant="destructive" onClick={onConfirm} disabled={isDeleting}>
            {t('Delete')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const ExpensesDonutChart = ({
  categoryTotals,
  totalAmount,
  currency,
}: {
  categoryTotals: Record<string, number>
  totalAmount: number
  currency: string
}) => {
  const { t } = useTranslation()

  const { chartData, chartConfig } = useMemo(() => {
    const entries = Object.entries(categoryTotals)

    const data = entries.map(([category, amount]) => ({
      category,
      amount,
      fill: categoryColors[category] ?? fallbackColor,
    }))

    const config: ChartConfig = entries.reduce<ChartConfig>((acc, [category]) => {
      acc[category] = {
        label: CATEGORY_ICONS[category]?.label ?? category,
        color: categoryColors[category] ?? fallbackColor,
      }
      return acc
    }, {})

    return { chartData: data, chartConfig: config }
  }, [categoryTotals])

  return (
    <div className="w-full bg-card rounded-lg p-4">
      <span className="block text-sm text-muted-foreground text-center">{t('Total trip expense')}</span>
      <div className="border-b border-border mt-3" />

      <div className="flex items-center">
        <div className="flex flex-col items-center flex-1">
          <ChartContainer config={chartConfig} className="aspect-square max-h-50 w-full">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="amount"
                nameKey="category"
                innerRadius={70}
                outerRadius={80}
                strokeWidth={2}
                stroke="var(--background)"
                cornerRadius={8}
              >
                <Label
                  content={({ viewBox }) => {
                    if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                      const formatted = formatCurrency(totalAmount, currency)
                      const fontSize = Math.min(18, Math.floor(182 / formatted.length))
                      return (
                        <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                          <tspan
                            x={viewBox.cx}
                            y={(viewBox.cy ?? 0) - 8}
                            className="fill-foreground font-bold"
                            fontSize={fontSize}
                          >
                            {formatted}
                          </tspan>
                          <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) + 12} className="fill-muted-foreground text-xs">
                            {t('Total')}
                          </tspan>
                        </text>
                      )
                    }
                  }}
                />
              </Pie>
            </PieChart>
          </ChartContainer>
        </div>

        <div className="flex flex-col gap-2">
          {Object.entries(categoryTotals).map(([category]) => (
            <div key={category} className="flex items-center gap-1.5">
              <div
                className="size-2.5 rounded-full shrink-0"
                style={{ backgroundColor: categoryColors[category] ?? fallbackColor }}
              />
              <span className="text-xs text-muted-foreground">{t(CATEGORY_ICONS[category]?.label ?? category)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const ExpenseItem = ({
  expense,
  hasRelatedEvent,
  onClick,
}: {
  expense: ExpenseSummary
  hasRelatedEvent: boolean
  onClick: () => void
}) => {
  const Icon = CATEGORY_ICONS[expense.category]?.icon ?? CircleDollarSignIcon
  const { formatDate } = useFormatDate()

  return (
    <button
      type="button"
      className="w-full p-3 flex items-center gap-3 bg-card rounded-lg text-left hover:bg-card/80 transition-colors"
      onClick={onClick}
    >
      <div className="p-2.5 bg-secondary rounded-full shrink-0">
        <Icon className="size-5 text-primary" />
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        <span className="text-sm font-medium truncate">{expense.title}</span>
        <span className="text-xs text-muted-foreground">
          {formatDate(
            new Date(expense.createdAt),
            differenceInDays(new Date(), new Date(expense.createdAt)) > 7
              ? 'dd/MM/yyyy'
              : 'EEEE, HH:mm',
          )}
        </span>
      </div>

      <div className="flex flex-col items-end shrink-0">
        <span className="text-sm font-semibold">{formatCurrency(expense.totalAmount, expense.currency)}</span>
        <div className="flex items-center gap-1 text-muted-foreground">
          {hasRelatedEvent && <CalendarHeartIcon className="size-3.5 text-primary" />}
          <div className="flex items-center gap-0.5">
            <UsersIcon className="size-3" />
            <span className="text-xs">{expense.participantsCount}</span>
          </div>
        </div>
      </div>
    </button>
  )
}

const ExpenseDetailDialog = ({
  expense,
  participants,
  relatedEventName,
  onClose,
  onEdit,
  onDelete,
  canManage,
}: {
  expense: ExpenseSummary | null
  participants: ParticipantSummary[]
  relatedEventName: string | null
  onClose: () => void
  onEdit: () => void
  onDelete: () => void
  canManage: boolean
}) => {
  const { t } = useTranslation()
  const { formatDate } = useFormatDate()

  if (!expense) {
    return null
  }

  const Icon = CATEGORY_ICONS[expense.category]?.icon ?? CircleDollarSignIcon
  const payer = participants.find(p => p.userId === expense.paidByUserId)

  return (
    <Dialog open onOpenChange={open => !open && onClose()}>
      <DialogContent className="overflow-hidden">
        <DialogHeader className="overflow-hidden">
          <div className="flex flex-col items-center gap-4 w-full overflow-hidden">
            <DialogTitle className="truncate max-w-full text-center px-6">{expense.title}</DialogTitle>
            <div className="p-2.5 bg-secondary rounded-full shrink-0">
              <Icon className="size-5 text-primary" />
            </div>
            <p className="text-sm text-muted-foreground">
              {t(CATEGORY_ICONS[expense.category]?.label ?? expense.category)} &middot;{' '}
              {formatDate(new Date(expense.createdAt), 'dd/MM/yyyy, HH:mm')}
            </p>
          </div>
        </DialogHeader>

        <Separator />

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{t('Amount')}</span>
            <span className="text-sm font-semibold">{formatCurrency(expense.totalAmount, expense.currency)}</span>
          </div>

          {expense.description && (
            <div className="flex items-start gap-4">
              <span className="text-sm text-muted-foreground shrink-0">{t('Description')}</span>
              <div className="flex-1 min-w-0 overflow-hidden text-right">
                <p className="text-sm break-all line-clamp-3">{expense.description}</p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-muted-foreground shrink-0">{t('Paid by')}</span>
            <div className="flex items-center gap-2 min-w-0">
              {payer && (
                <Avatar className="size-5 text-[10px] shrink-0">
                  <AvatarImage src={resolveMediaUrl(payer.avatar.url)} alt={payer.name} />
                  <AvatarFallback style={{ backgroundColor: payer.avatar.color }}>
                    {payer.avatar.initials}
                  </AvatarFallback>
                </Avatar>
              )}
              <span className="text-sm truncate">{payer?.name ?? '-'}</span>
            </div>
          </div>

          {relatedEventName && (
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-muted-foreground shrink-0">{t('Related event')}</span>
              <div className="flex items-center gap-2 min-w-0">
                <div className="rounded-full bg-secondary p-1.5 shrink-0">
                  <LinkIcon className="size-3.5 text-primary" />
                </div>
                <span className="text-sm truncate">{relatedEventName}</span>
              </div>
            </div>
          )}
        </div>

        <Separator />

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">{t('Participants')}</span>
          {expense.assignments.map(assignment => {
            const participant = participants.find(p => p.userId === assignment.userId)
            return (
              <div key={assignment.userId} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 min-w-0">
                  {participant && (
                    <Avatar className="size-6 text-[10px] shrink-0">
                      <AvatarImage src={resolveMediaUrl(participant.avatar.url)} alt={participant.name} />
                      <AvatarFallback style={{ backgroundColor: participant.avatar.color }}>
                        {participant.avatar.initials}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <span className="text-sm truncate">{participant?.name ?? '-'}</span>
                </div>
                <span className="text-sm text-muted-foreground">
                  {formatCurrency(assignment.owedAmount, expense.currency)}
                </span>
              </div>
            )
          })}
        </div>

        {canManage && (
          <DialogFooter className="flex-row gap-2">
            <Button variant="outline" className="flex-1" onClick={onEdit}>
              <PencilIcon className="size-4" />
              {t('Edit Expense')}
            </Button>
            <Button variant="destructive" className="flex-1" onClick={onDelete}>
              <Trash2Icon className="size-4" />
              {t('Delete')}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}

const ExpensesPageLoading = () => {
  const { t } = useTranslation()

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t('Expenses')} />

      <div className="w-full p-4 flex flex-col gap-4">
        <Skeleton className="h-65 w-full rounded-lg" />

        <Skeleton className="h-16 w-full rounded-lg" />

        <div className="flex gap-2">
          <Skeleton className="h-8 w-32 rounded-full" />
          <Skeleton className="h-8 w-28 rounded-full" />
        </div>

        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
      </div>
    </div>
  )
}
