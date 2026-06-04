import { useNavigate } from '@tanstack/react-router'
import { differenceInDays } from 'date-fns'
import {
  ArrowDownNarrowWideIcon,
  ArrowDownUpIcon,
  ArrowUpWideNarrowIcon,
  BanknoteArrowDownIcon,
  BanknoteArrowUpIcon,
  BusIcon,
  CalendarArrowDownIcon,
  CalendarArrowUpIcon,
  CalendarHeartIcon,
  CheckIcon,
  ChevronRightIcon,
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
  WalletIcon,
  WifiIcon,
} from 'lucide-react'
import type React from 'react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppAvatar } from '@/components/avatar'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { useFormatCurrency } from '@/hooks/helpers/use-format-currency'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import { cn } from '@/lib/utils'
import type { ExpenseSummary } from '@/types/expense-types'
import type { ParticipantSummary } from '@/types/participant-types'
import { BudgetFormDrawer } from './_components/budget-form-drawer'
import { type ExpenseFilter, type ExpenseSort, useExpensesPageModel } from './page-model'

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
  sort,
  setSort,
  currencyGroups,
  budgetSummary,
  isBudgetDrawerOpen,
  setIsBudgetDrawerOpen,
  budgetForm,
  handleBudgetSubmit,
  isSavingBudget,
  isEditingBudget,
  openBudgetDrawer,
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
        <main className="relative flex-1 w-full max-w-6xl flex flex-col overflow-y-hidden">
          <section className="flex-1 w-full flex flex-col lg:flex-row gap-4 overflow-y-auto scrollbar-hidden px-4">
            {budgetSummary ? (
              <BudgetCard budget={budgetSummary} onEdit={openBudgetDrawer} />
            ) : (
              <AddBudgetCTA onClick={openBudgetDrawer} />
            )}

            {currencyGroups.map(group => (
              <div key={group.currency} className="flex flex-col gap-5">
                <ExpenseDistributionSection
                  categoryTotals={group.categoryTotals}
                  totalAmount={group.totalAmount}
                  currency={group.currency}
                />

                <TotalSection totalAmount={group.totalAmount} currency={group.currency} />
              </div>
            ))}

            <div className="flex flex-col gap-3 lg:w-2/3 pt-4">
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

                <SortPopover sort={sort} onChange={setSort} />
              </div>

              <div className="flex flex-col gap-2">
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
            <>
              <section className="w-full p-4 sm:hidden">
                <Button type="button" className="w-full mx-auto" onClick={openAddExpense}>
                  <CirclePlusIcon className="size-4" />
                  {t('Add expense')}
                </Button>
              </section>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col p-4 pt-10 bg-linear-to-t from-background via-background/95 to-transparent">
                <Button type="button" className="w-full pointer-events-auto" onClick={openAddExpense}>
                  <CirclePlusIcon className="size-4" />
                  {t('Add expense')}
                </Button>
              </div>
            </>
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

      <BudgetFormDrawer
        isOpen={isBudgetDrawerOpen}
        onOpenChange={setIsBudgetDrawerOpen}
        form={budgetForm}
        onSubmit={handleBudgetSubmit}
        isSubmitting={isSavingBudget}
        isEditing={isEditingBudget}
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

type BudgetSummary = NonNullable<ReturnType<typeof useExpensesPageModel>['budgetSummary']>

const BudgetCard = ({ budget, onEdit }: { budget: BudgetSummary; onEdit?: () => void }) => {
  const { t } = useTranslation()
  const formatCurrency = useFormatCurrency()

  return (
    <div data-testid="budget-card" className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2.5 bg-secondary rounded-full shrink-0">
            <WalletIcon className="size-5 text-primary" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 text-muted-foreground">
              <span className="text-sm">{t('Budget')}</span>
              {onEdit && (
                <button
                  type="button"
                  onClick={onEdit}
                  aria-label={t('Edit budget')}
                  data-testid="edit-budget-btn"
                  className="hover:text-foreground transition-colors"
                >
                  <PencilIcon className="size-3.5" />
                </button>
              )}
            </div>
            <span className="text-2xl font-bold truncate">{formatCurrency(budget.amount, budget.currency)}</span>
          </div>
        </div>

        <CircularProgress value={budget.usedPercent} />
      </div>

      <Progress value={budget.usedPercent} />

      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span data-testid="budget-used" className="truncate">
          {formatCurrency(budget.used, budget.currency)} {t('Used').toLowerCase()}
        </span>
        <span data-testid="budget-remaining" className="truncate">
          {formatCurrency(budget.remaining, budget.currency)} {t('Remaining').toLowerCase()}
        </span>
      </div>
    </div>
  )
}

const AddBudgetCTA = ({ onClick }: { onClick: () => void }) => {
  const { t } = useTranslation()

  return (
    <div data-testid="add-budget-cta" className="flex items-center gap-3">
      <div className="p-2.5 bg-secondary rounded-full shrink-0">
        <WalletIcon className="size-5 text-primary" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{t('Budget')}</p>
        <p className="text-xs text-muted-foreground">{t('Set a budget to track your spending')}</p>
      </div>

      <button
        type="button"
        data-testid="add-budget-cta-btn"
        onClick={onClick}
        className="flex items-center gap-1 text-sm font-medium text-primary shrink-0 hover:opacity-80 transition-opacity"
      >
        {t('Add')}
        <ChevronRightIcon className="size-4" />
      </button>
    </div>
  )
}

const SORT_OPTIONS: { value: ExpenseSort; label: string; icon: React.ElementType }[] = [
  { value: 'date-asc', label: 'Date ascending', icon: CalendarArrowUpIcon },
  { value: 'date-desc', label: 'Date descending', icon: CalendarArrowDownIcon },
  { value: 'amount-asc', label: 'Amount ascending', icon: BanknoteArrowUpIcon },
  { value: 'amount-desc', label: 'Amount descending', icon: BanknoteArrowDownIcon },
]

const SortPopover = ({ sort, onChange }: { sort: ExpenseSort; onChange: (value: ExpenseSort) => void }) => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [hasSelected, setHasSelected] = useState(false)

  const TriggerIcon = hasSelected
    ? sort.endsWith('-asc')
      ? ArrowDownNarrowWideIcon
      : ArrowUpWideNarrowIcon
    : ArrowDownUpIcon

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={t('Sort by')}
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-card hover:bg-card/80 transition-colors"
        >
          <TriggerIcon className="size-4 text-primary" />
        </button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-56 p-1">
        {SORT_OPTIONS.map(option => {
          const Icon = option.icon
          const isActive = sort === option.value

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onChange(option.value)
                setHasSelected(true)
                setOpen(false)
              }}
              className={cn(
                'w-full flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors hover:bg-accent',
                isActive ? 'text-primary' : 'text-foreground',
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span className="flex-1 text-left">{t(option.label)}</span>
              {isActive && <CheckIcon className="size-4 shrink-0" />}
            </button>
          )
        })}
      </PopoverContent>
    </Popover>
  )
}

const CircularProgress = ({ value }: { value: number }) => {
  const { t } = useTranslation()

  const radius = 26
  const circumference = 2 * Math.PI * radius
  const clamped = Math.min(Math.max(value, 0), 100)
  const offset = circumference - (clamped / 100) * circumference

  return (
    <div className="relative size-16 shrink-0">
      <svg viewBox="0 0 64 64" className="size-full -rotate-90" role="img" aria-label={`${Math.round(clamped)}%`}>
        <circle cx="32" cy="32" r={radius} fill="none" strokeWidth="6" className="stroke-secondary" />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          className="stroke-primary"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="text-sm font-semibold">{Math.round(clamped)}%</span>
        <span className="mt-0.5 text-[9px] text-muted-foreground">{t('Used').toLowerCase()}</span>
      </div>
    </div>
  )
}

const CategoryDonut = ({ segments }: { segments: { key: string; value: number; color: string }[] }) => {
  const radius = 50
  const circumference = 2 * Math.PI * radius
  const total = segments.reduce((sum, segment) => sum + segment.value, 0)
  let offset = 0

  return (
    <svg viewBox="0 0 120 120" className="size-28 shrink-0 -rotate-90" role="img" aria-label="distribution">
      <circle cx="60" cy="60" r={radius} fill="none" strokeWidth="16" className="stroke-secondary" />
      {total > 0 &&
        segments.map(segment => {
          const dash = (segment.value / total) * circumference
          const arc = (
            <circle
              key={segment.key}
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              strokeWidth="16"
              stroke={segment.color}
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
            />
          )
          offset += dash
          return arc
        })}
    </svg>
  )
}

const ExpenseDistributionSection = ({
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

  const entries = Object.entries(categoryTotals)
  const segments = entries.map(([category, amount]) => ({
    key: category,
    value: amount,
    color: categoryColors[category] ?? fallbackColor,
  }))

  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-medium">{t('Expense distribution')}</span>

      <div className="flex items-center gap-4">
        <CategoryDonut segments={segments} />

        <div className="flex-1 min-w-0 flex flex-col gap-3">
          {entries.map(([category, amount]) => {
            const Icon = CATEGORY_ICONS[category]?.icon ?? CircleDollarSignIcon
            const color = categoryColors[category] ?? fallbackColor
            const percent = totalAmount > 0 ? Math.round((amount / totalAmount) * 100) : 0

            return (
              <div key={category} className="flex items-center gap-2">
                <div className="p-1.5 bg-secondary rounded-full shrink-0">
                  <Icon className="size-4" style={{ color }} />
                </div>

                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs truncate">{t(CATEGORY_ICONS[category]?.label ?? category)}</span>
                    <span className="text-xs font-semibold shrink-0">{percent}%</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="h-1 flex-1 rounded-full bg-secondary overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${percent}%`, backgroundColor: color }} />
                    </div>
                    <span className="text-[10px] text-muted-foreground shrink-0">
                      {formatCurrency(amount, currency)}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

const TotalSection = ({ totalAmount, currency }: { totalAmount: number; currency: string }) => {
  const { t } = useTranslation()
  const formatCurrency = useFormatCurrency()

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <div className="p-1.5 bg-secondary rounded-full shrink-0">
          <CircleDollarSignIcon className="size-4 text-primary" />
        </div>
        <span className="text-sm text-muted-foreground">{t('Total')}</span>
      </div>
      <span className="text-base font-semibold truncate">{formatCurrency(totalAmount, currency)}</span>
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
        <Skeleton className="h-32 w-full rounded-2xl" />

        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>

        <Skeleton className="h-8 w-52 rounded-full" />

        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
      </div>
    </div>
  )
}
