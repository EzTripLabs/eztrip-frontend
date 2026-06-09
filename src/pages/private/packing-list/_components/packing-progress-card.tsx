import { PlusIcon } from 'lucide-react'
import { memo, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'

type PackingProgressCardProps = {
  tripName: string
  remainingTimeLabel: string
  checkedCount: number
  totalCount: number
  onAddCategoryClick: () => void
}

export const PackingProgressCard = memo(
  ({ tripName, remainingTimeLabel, checkedCount, totalCount, onAddCategoryClick }: PackingProgressCardProps) => {
    const { t } = useTranslation()

    const progress = useMemo(() => {
      if (!totalCount) {
        return 0
      }

      return Math.round((checkedCount / totalCount) * 100)
    }, [checkedCount, totalCount])

    return (
      <section
        className="w-full flex flex-col gap-3 bg-card rounded-lg border p-4 shadow-sm"
        data-testid="packing-progress-card"
      >
        <div className="w-full flex items-center justify-between gap-2">
          <h2 className="w-full text-sm text-card-foreground truncate" data-testid="packing-trip-name">
            {tripName}
          </h2>

          <div
            className="min-w-max text-xs text-primary px-2 py-1 rounded-full border"
            data-testid="packing-remaining-time"
          >
            {remainingTimeLabel}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="w-full flex items-center justify-between gap-3">
            <div className="text-3xl font-bold">{progress}%</div>

            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={onAddCategoryClick}
              data-testid="packing-add-category-button"
            >
              <PlusIcon className="size-5" />
              {t('Add category')}
            </Button>
          </div>

          <div className="text-xs text-muted-foreground" data-testid="packing-items-progress">
            {t('{{checkedCount}}/{{totalCount}} items packed', { checkedCount, totalCount })}
          </div>

          <Progress value={progress} />
        </div>
      </section>
    )
  },
)
