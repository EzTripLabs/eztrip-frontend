import { PencilIcon, WalletIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Progress } from '@/components/ui/progress'
import { useFormatCurrency } from '@/hooks/helpers/use-format-currency'
import type { BudgetSummary } from '@/types/trip-types'

type BudgetCardProps = { budget: BudgetSummary; onEdit: () => void }

export const BudgetCard = ({ budget, onEdit }: BudgetCardProps) => {
  const { t } = useTranslation()

  const formatCurrency = useFormatCurrency()

  return (
    <button
      type="button"
      data-testid="budget-card"
      className="flex flex-col gap-3 p-4 bg-card rounded-lg border"
      onClick={onEdit}
    >
      <div className="w-full flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="p-3 bg-secondary rounded-full shrink-0">
            <WalletIcon className="size-6 text-primary" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 text-muted-foreground">
              <span className="text-sm">{t('Budget')}</span>

              <PencilIcon className="size-3.5" />
            </div>
            <span className="text-2xl font-bold truncate">{formatCurrency(budget.amount, budget.currency)}</span>
          </div>
        </div>

        <CircularProgress value={budget.usedPercent} />
      </div>

      <Progress value={budget.usedPercent} />

      <div className="w-full flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span data-testid="budget-used" className="truncate">
          {formatCurrency(budget.used, budget.currency)} {t('Used').toLowerCase()}
        </span>

        <span data-testid="budget-remaining" className="truncate">
          {formatCurrency(budget.remaining, budget.currency)} {t('Remaining').toLowerCase()}
        </span>
      </div>
    </button>
  )
}

const CircularProgress = ({ value }: { value: number }) => {
  const { t } = useTranslation()

  const radius = 30
  const circumference = 2 * Math.PI * radius
  const clamped = Math.min(Math.max(value, 0), 100)
  const offset = circumference - (clamped / 100) * circumference

  return (
    <div className="relative size-17 shrink-0">
      <svg viewBox="0 0 68 68" className="size-full -rotate-90" role="img" aria-label={`${Math.round(clamped)}%`}>
        <circle cx="34" cy="34" r={radius} fill="none" strokeWidth="4" className="stroke-secondary" />
        <circle
          cx="34"
          cy="34"
          r={radius}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          className="stroke-primary"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col gap-0.5 items-center justify-center">
        <span className="text-sm leading-none font-semibold">{Math.round(clamped)}%</span>
        <span className="text-xs leading-none text-muted-foreground lowercase">{t('Used')}</span>
      </div>
    </div>
  )
}
