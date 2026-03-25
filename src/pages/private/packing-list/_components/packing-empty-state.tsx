import { BackpackIcon, PlusIcon, SparklesIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

type PackingEmptyStateProps = {
  onCreateFirstCategoryClick: () => void
  onApplyTemplateClick: () => void
}

export function PackingEmptyState({ onCreateFirstCategoryClick, onApplyTemplateClick }: PackingEmptyStateProps) {
  const { t } = useTranslation()

  return (
    <section
      className="h-full min-h-70 w-full flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card p-6"
      data-testid="packing-empty-state"
    >
      <div className="size-16 rounded-full bg-secondary flex items-center justify-center">
        <BackpackIcon className="size-8 text-primary" />
      </div>

      <div className="flex flex-col gap-1 text-center">
        <h2 className="text-base font-semibold">{t('Start your packing checklist')}</h2>

        <p className="text-sm text-muted-foreground">
          {t('Add your first category to organize what you need for the trip')}
        </p>
      </div>

      <Button
        type="button"
        className="w-full max-w-65"
        onClick={onCreateFirstCategoryClick}
        data-testid="packing-create-first-category-button"
      >
        <SparklesIcon className="size-5" />
        {t('Create first category')}
      </Button>

      <Button
        type="button"
        variant="outline"
        className="w-full max-w-65"
        onClick={onApplyTemplateClick}
        data-testid="packing-apply-template-button"
      >
        <PlusIcon className="size-5" />
        {t('Use starter template')}
      </Button>
    </section>
  )
}
