import { differenceInDays } from 'date-fns'
import { ChevronDownIcon, LockKeyholeIcon, UsersIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useFormatCurrency } from '@/hooks/helpers/use-format-currency'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import { cn } from '@/lib/utils'
import type { ExpenseSummary } from '@/types/expense-types'
import { CATEGORY_ICONS, DEFAULT_CATEGORY_ICON } from '@/utils/expense-category-icons'

type EventExpensesCardProps = {
  expenses: ExpenseSummary[]
  isExpanded: boolean
  onToggle: () => void
  totalExpenses: number
}

export const EventExpensesCard = ({ expenses, isExpanded, onToggle, totalExpenses }: EventExpensesCardProps) => {
  const { t } = useTranslation()
  const formatCurrency = useFormatCurrency()

  if (expenses.length === 0) {
    return null
  }

  return (
    <section data-testid="event-expenses-card" className="bg-card rounded-lg border p-4 shadow-sm">
      <button
        data-testid="expenses-toggle"
        type="button"
        className="w-full flex items-center justify-between gap-4"
        onClick={onToggle}
      >
        <span className="text-base font-medium">
          {t('Expenses')} ({expenses.length}) &bull; {formatCurrency(totalExpenses, expenses[0]?.currency ?? 'BRL')}
        </span>
        <ChevronDownIcon className={cn('size-5 transition-transform', isExpanded && 'rotate-180')} />
      </button>

      {isExpanded && (
        <div className="flex flex-col gap-2 mt-3">
          {expenses.map(expense => (
            <ExpenseItem key={expense.id} expense={expense} />
          ))}
        </div>
      )}
    </section>
  )
}

const ExpenseItem = ({ expense }: { expense: ExpenseSummary }) => {
  const Icon = CATEGORY_ICONS[expense.category]?.icon ?? DEFAULT_CATEGORY_ICON
  const { formatDate } = useFormatDate()
  const formatCurrency = useFormatCurrency()

  return (
    <div
      data-testid={`expense-item-${expense.id}`}
      className="w-full p-3 flex items-center gap-3 bg-card rounded-lg border text-left hover:bg-card/80 transition-colors"
    >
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
