import { CircleDollarSignIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useFormatCurrency } from '@/hooks/helpers/use-format-currency'
import type { ExpenseFilter } from '../page-model'

type TotalSpendingCardProps = {
  totalAmount: number
  userShare: number
  currency: string
  filter: ExpenseFilter
}

export const TotalSpendingCard = ({ totalAmount, userShare, currency, filter }: TotalSpendingCardProps) => {
  const { t } = useTranslation()

  const formatCurrency = useFormatCurrency()

  const totalLabel =
    filter === 'mine'
      ? t('Total shared with you')
      : filter === 'private'
        ? t('Total private expenses')
        : t('Total spent on the trip')

  return (
    <div className="flex items-start justify-between gap-3 p-4 bg-card rounded-lg border">
      <div className="flex items-center gap-2">
        <div className="p-3 bg-secondary rounded-full shrink-0">
          <CircleDollarSignIcon className="size-6 text-primary" />
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm text-foreground">{totalLabel}</span>
          <span className="text-sm font-semibold" data-testid={`total-spending-cardtotal-${currency}`}>
            {formatCurrency(totalAmount, currency)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">{t('Your share')}</span>
          <span className="text-xs text-muted-foreground" data-testid={`total-spending-cardshare-${currency}`}>
            {formatCurrency(userShare, currency)}
          </span>
        </div>
      </div>
    </div>
  )
}
