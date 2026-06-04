import { ChevronRightIcon, WalletIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'

type AddBudgetCtaProps = {
  onClick: () => void
}

export const AddBudgetCta = ({ onClick }: AddBudgetCtaProps) => {
  const { t } = useTranslation()

  return (
    <button
      type="button"
      data-testid="add-budget-cta"
      className="w-full flex items-center gap-3 p-4 bg-card rounded-lg border"
      onClick={onClick}
    >
      <div className="p-3 bg-secondary rounded-full shrink-0">
        <WalletIcon className="size-6 text-primary" />
      </div>

      <div className="min-w-0 flex-1 text-start">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium">{t('Budget')}</p>

          <span className="flex items-center gap-1 text-sm font-medium text-primary shrink-0 hover:opacity-80 transition-opacity">
            {t('Add')}
            <ChevronRightIcon className="size-5" />
          </span>
        </div>

        <p className="mt-1 text-xs text-muted-foreground">{t('Set a budget to track your spending')}</p>
      </div>
    </button>
  )
}
