import { useNavigate } from '@tanstack/react-router'
import { differenceInDays } from 'date-fns'
import {
  BanknoteArrowDownIcon,
  BusIcon,
  CalendarHeartIcon,
  CircleDollarSignIcon,
  CirclePlusIcon,
  CompassIcon,
  FuelIcon,
  GiftIcon,
  HeartPulseIcon,
  HomeIcon,
  LockKeyholeIcon,
  PencilIcon,
  PlaneIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  TicketIcon,
  Trash2Icon,
  UsersIcon,
  UtensilsIcon,
  WifiIcon,
} from 'lucide-react'
import type React from 'react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Label, Pie, PieChart } from 'recharts'
import { AppAvatar } from '@/components/avatar'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { type ChartConfig, ChartContainer } from '@/components/ui/chart'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { useFormatCurrency } from '@/hooks/helpers/use-format-currency'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import type { ExpenseSummary } from '@/types/expense-types'
import type { ParticipantSummary } from '@/types/participant-types'
import { type ExpenseFilter, useExpensesPageModel } from './page-model'

const CATEGORY_ICONS: Record<string, { icon: React.ElementType; label: string }> = {
  Transport: { icon: BusIcon, label: 'Transport' },
  Food: { icon: UtensilsIcon, label: 'Food' },
  Accommodation: { icon: HomeIcon, label: 'Accommodation' },
  Shopping: { icon: ShoppingBagIcon, label: 'Shopping' },
  Entertainment: { icon: TicketIcon, label: 'Entertainment' },
  Flight: { icon: PlaneIcon, label: 'Flight' },
  Tour: { icon: CompassIcon, label: 'Tour' },
  Health: { icon: HeartPulseIcon, label: 'Health' },
  Insurance: { icon: ShieldCheckIcon, label: 'Insurance' },
  Communication: { icon: WifiIcon, label: 'Communication' },
  Fuel: { icon: FuelIcon, label: 'Fuel' },
  Gifts: { icon: GiftIcon, label: 'Gifts' },
  Other: { icon: CircleDollarSignIcon, label: 'Other' },
}

const categoryColors: Record<string, string> = {
  Food: 'oklch(0.72 0.18 140)',
  Transport: 'oklch(0.65 0.22 265)',
  Accommodation: 'oklch(0.68 0.20 50)',
  Shopping: 'oklch(0.62 0.22 10)',
  Entertainment: 'oklch(0.70 0.20 310)',
  Flight: 'oklch(0.72 0.18 220)',
  Tour: 'oklch(0.67 0.20 35)',
  Health: 'oklch(0.65 0.25 10)',
  Insurance: 'oklch(0.70 0.15 160)',
  Communication: 'oklch(0.60 0.20 240)',
  Fuel: 'oklch(0.68 0.22 80)',
  Gifts: 'oklch(0.75 0.20 30)',
  Other: 'oklch(0.66 0.18 200)',
}

const fallbackColor = 'oklch(0.66 0.18 200)'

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
  participants,
}: ReturnType<typeof useExpensesPageModel>) => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  if (isExpensesLoading) {
    return <ExpensesPageLoading />
  }

  if (!tripSummary) {
    navigate({
      to: '/trips/$tripId/not-found',
      params: params => params,
      from: '/trips/$tripId/expenses',
    })
    return
  }

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t('Expenses')} />

      {expenses.length === 0 && filter === 'all' ? (
        <main className="flex-1 w-full max-w-6xl p-4 flex flex-col items-center justify-center gap-5">
          <div className="size-55 flex items-center justify-center bg-muted rounded-full">
            <BanknoteArrowDownIcon className="size-27.5 text-muted-foreground stroke-1 shrink-0" />
          </div>

          <p className="text-base text-muted-foreground text-center">{t('No expenses registered yet')}</p>

          {canAddExpense && (
            <Button type="button" className="w-75" onClick={openAddExpense}>
              <CirclePlusIcon className="size-4" />
              {t('Add expense')}
            </Button>
          )}
        </main>
      ) : (
        <main className="flex-1 w-full max-w-6xl flex flex-col overflow-y-hidden">
          <section className="flex-1 w-full flex flex-col md:flex-row gap-4 overflow-y-auto scrollbar-hidden px-4">
            <div className="pt-4 flex flex-col gap-3 md:w-1/3 md:min-w-72">
              {currencyGroups.map(group => (
                <ExpensesDonutChart
                  key={group.currency}
                  categoryTotals={group.categoryTotals}
                  totalAmount={group.totalAmount}
                  currency={group.currency}
                />
              ))}
            </div>

            <div className="flex flex-col gap-3 md:w-2/3 pt-4">
              <div className="flex items-center justify-between gap-2">
                <Select value={filter} onValueChange={value => setFilter(value as ExpenseFilter)}>
                  <SelectTrigger size="sm" className="w-52 rounded-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('All expenses')}</SelectItem>
                    <SelectItem value="mine">{t('My expenses')}</SelectItem>
                    <SelectItem value="private">{t('Private expenses')}</SelectItem>
                  </SelectContent>
                </Select>

                {canAddExpense && (
                  <Button type="button" className="hidden sm:flex" onClick={openAddExpense}>
                    <CirclePlusIcon className="size-4" />
                    {t('Add expense')}
                  </Button>
                )}
              </div>

              <div className="flex flex-col gap-2 pb-2">
                {expenses.length === 0 ? (
                  <p className="py-8 text-sm text-muted-foreground text-center">{t('No expenses found')}</p>
                ) : (
                  expenses.map(expense => (
                    <ExpenseItem key={expense.id} expense={expense} onClick={() => setSelectedExpenseId(expense.id)} />
                  ))
                )}
              </div>
            </div>
          </section>

          {canAddExpense && (
            <section className="w-full p-4 sm:hidden">
              <Button type="button" className="w-full max-w-lg mx-auto" onClick={openAddExpense}>
                <CirclePlusIcon className="size-4" />
                {t('Add expense')}
              </Button>
            </section>
          )}
        </main>
      )}

      <ExpenseDetailDialog
        expense={selectedExpense}
        participants={participants}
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
  const formatCurrency = useFormatCurrency()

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
    <div className="w-full flex flex-col gap-4 bg-card rounded-lg p-4">
      <span className="block text-sm text-muted-foreground text-center">{t('Total trip expense')}</span>
      <Separator />

      <div className="flex sm:flex-col justify-between gap-4">
        <ChartContainer
          config={chartConfig}
          className="p-0 w-40 h-40 aspect-square max-h-50 sm:self-center overflow-hidden"
        >
          <PieChart margin={{ bottom: 0, left: 0, right: 0, top: 0 }}>
            <Pie
              data={chartData}
              dataKey="amount"
              nameKey="category"
              innerRadius={70}
              outerRadius={80}
              strokeWidth={2}
              stroke="var(--background)"
              cornerRadius={8}
              spacing={0}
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

        <div className="flex flex-col gap-2">
          {Object.entries(categoryTotals).map(([category]) => (
            <div key={category} className="flex items-center gap-1.5">
              <div
                className="size-2.5 rounded-full shrink-0"
                style={{
                  backgroundColor: categoryColors[category] ?? fallbackColor,
                }}
              />
              <span className="text-xs text-muted-foreground">{t(CATEGORY_ICONS[category]?.label ?? category)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const ExpenseItem = ({ expense, onClick }: { expense: ExpenseSummary; onClick: () => void }) => {
  const Icon = CATEGORY_ICONS[expense.category]?.icon ?? CircleDollarSignIcon
  const { formatDate } = useFormatDate()
  const formatCurrency = useFormatCurrency()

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
        <span className="text-sm truncate">{expense.title}</span>
        <span className="text-xs text-muted-foreground">
          {formatDate(
            new Date(expense.createdAt),
            differenceInDays(new Date(), new Date(expense.createdAt)) > 7 ? 'dd/MM/yyyy' : 'EEEE, HH:mm',
          )}
        </span>
      </div>

      <div className="flex flex-col items-end gap-1 shrink-0">
        <span className="text-sm font-semibold">{formatCurrency(expense.totalAmount, expense.currency)}</span>
        <div className="flex items-center gap-1 text-muted-foreground">
          {expense.isPrivate && <LockKeyholeIcon className="size-4" />}
          {expense.relatedEvent && <CalendarHeartIcon className="size-4" />}
          <div className="flex items-center gap-0.5">
            <UsersIcon className="size-4" />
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
  onClose,
  onEdit,
  onDelete,
  canManage,
}: {
  expense: ExpenseSummary | null
  participants: ParticipantSummary[]
  onClose: () => void
  onEdit: () => void
  onDelete: () => void
  canManage: boolean
}) => {
  const { t } = useTranslation()
  const { formatDate } = useFormatDate()
  const formatCurrency = useFormatCurrency()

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
              {payer && <AppAvatar avatar={payer.avatar} size="sm" alt={payer.name} className="shrink-0" />}
              <span className="text-sm truncate">{payer?.name ?? '-'}</span>
            </div>
          </div>

          {expense.relatedEvent && (
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground shrink-0">{t('Related event')}</span>
              <div className="flex-1 min-w-0 overflow-hidden text-right">
                <p className="text-sm break-all line-clamp-1">{expense.relatedEvent.name}</p>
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
                    <AppAvatar avatar={participant.avatar} size="sm" alt={participant.name} className="shrink-0" />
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

        <Skeleton className="h-8 w-52 rounded-full" />

        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
      </div>
    </div>
  )
}
