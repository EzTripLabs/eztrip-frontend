import { Link, useNavigate } from '@tanstack/react-router'
import { differenceInDays } from 'date-fns'
import {
  ArrowDownNarrowWideIcon,
  ArrowDownUpIcon,
  ArrowUpWideNarrowIcon,
  BanknoteArrowDownIcon,
  BanknoteArrowUpIcon,
  CalendarArrowDownIcon,
  CalendarArrowUpIcon,
  CalendarHeartIcon,
  CheckIcon,
  CirclePlusIcon,
  LockKeyholeIcon,
  PencilIcon,
  Trash2Icon,
  UsersIcon,
} from 'lucide-react'

import type React from 'react'
import { Fragment, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppAvatar } from '@/components/avatar'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { useFormatCurrency } from '@/hooks/helpers/use-format-currency'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import { cn } from '@/lib/utils'
import type { ExpenseSummary } from '@/types/expense-types'
import type { ParticipantSummary } from '@/types/participant-types'
import { CATEGORY_ICONS, DEFAULT_CATEGORY_ICON } from '@/utils/expense-category-icons'
import { AddBudgetCta } from './_components/add-budget-cta'
import { BudgetCard } from './_components/budget-card'
import { BudgetFormDrawer } from './_components/budget-form-drawer'
import { ExpensesDistribution } from './_components/expenses-distribution'
import { TotalSpendingCard } from './_components/total-spending-card'
import { type ExpenseFilter, type ExpenseSort, useExpensesPageModel } from './page-model'

export const ExpensesPageView = ({
  tripSummary,
  isTripLoading,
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

  if (isExpensesLoading || isTripLoading) {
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
        <main className="flex-1 w-full max-w-6xl p-4 flex flex-col gap-3">
          {!budgetSummary && <AddBudgetCta onClick={openBudgetDrawer} />}

          <div className="flex-1 flex flex-col items-center justify-center gap-4">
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
          </div>
        </main>
      ) : (
        <main className="relative flex-1 w-full flex flex-col overflow-y-hidden p-4">
          <section className="flex-1 w-full flex flex-col xl:flex-row gap-4 overflow-y-auto scrollbar-hidden">
            <div className="flex flex-col gap-4 xl:w-1/2">
              {budgetSummary ? (
                <BudgetCard budget={budgetSummary} onEdit={openBudgetDrawer} />
              ) : (
                <AddBudgetCta onClick={openBudgetDrawer} />
              )}

              {currencyGroups.map(group => (
                <Fragment key={group.currency}>
                  <ExpensesDistribution
                    categoryTotals={group.categoryTotals}
                    totalAmount={group.totalAmount}
                    currency={group.currency}
                  />

                  <TotalSpendingCard
                    totalAmount={group.totalAmount}
                    userShare={group.userShare}
                    currency={group.currency}
                    filter={filter}
                  />
                </Fragment>
              ))}
            </div>

            <div className="flex-1 flex flex-col gap-3 xl:w-1/2 pb-20">
              <div className="flex items-center gap-4">
                <Select value={filter} onValueChange={value => setFilter(value as ExpenseFilter)}>
                  <SelectTrigger size="sm" className="mr-auto w-52 rounded-full">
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

              <div className="flex-1 flex flex-col gap-2">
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
            <Link
              to="/trips/$tripId/expenses/add"
              from="/trips/$tripId/expenses"
              className="sm:hidden fixed bottom-5 right-5"
            >
              <Button type="button" size="icon-xl" className="md:w-auto md:ml-auto shrink-0">
                <BanknoteArrowDownIcon className="shrink-0" />
              </Button>
            </Link>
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
          <Button variant="destructive" onClick={onConfirm} disabled={isDeleting}>
            {t('Delete')}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={isDeleting}>
            {t('Cancel')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
      ? ArrowUpWideNarrowIcon
      : ArrowDownNarrowWideIcon
    : ArrowDownUpIcon

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          size="icon-lg"
          aria-label={t('Sort by')}
          className="flex shrink-0 items-center justify-center rounded-full bg-card hover:bg-card/80 transition-colors"
        >
          <TriggerIcon className="size-6 text-primary" />
        </Button>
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

const ExpenseItem = ({ expense, onClick }: { expense: ExpenseSummary; onClick: () => void }) => {
  const Icon = CATEGORY_ICONS[expense.category]?.icon ?? DEFAULT_CATEGORY_ICON
  const { formatDate } = useFormatDate()
  const formatCurrency = useFormatCurrency()

  return (
    <button
      type="button"
      className="w-full p-3 flex items-center gap-3 bg-card rounded-lg border text-left hover:bg-card/80 transition-colors"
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

  const Icon = CATEGORY_ICONS[expense.category]?.icon ?? DEFAULT_CATEGORY_ICON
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

      <main className="relative flex-1 w-full flex flex-col overflow-y-hidden p-4">
        <section className="flex-1 w-full flex flex-col xl:flex-row gap-4 overflow-y-auto scrollbar-hidden">
          <div className="flex flex-col gap-4 xl:w-1/2">
            <Skeleton className="h-32 w-full rounded-xl" />

            <Skeleton className="h-65 w-full rounded-xl" />

            <Skeleton className="h-24 w-full rounded-xl" />
          </div>

          <div className="flex-1 flex flex-col gap-3 xl:w-1/2 pb-20">
            <div className="flex items-center gap-4">
              <Skeleton className="h-8 w-52 rounded-full mr-auto" />

              <Skeleton className="hidden sm:block h-9 w-32 rounded-md" />

              <Skeleton className="size-10 rounded-full" />
            </div>

            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i.toString()} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        </section>

        <Skeleton className="sm:hidden fixed bottom-5 right-5 size-14 rounded-full" />
      </main>
    </div>
  )
}
