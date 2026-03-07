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

    const hasProgress = totalCount > 0

    const progress = useMemo(() => {
      if (!totalCount) {
        return 0
      }

      return Math.round((checkedCount / totalCount) * 100)
    }, [checkedCount, totalCount])

    return (
      <section className="w-full flex flex-col gap-3 bg-card rounded-2xl p-4 shadow-sm">
        <div className="w-full flex items-center justify-between gap-2">
          <h2 className="w-full text-sm text-card-foreground truncate">{tripName}</h2>

          <div className="min-w-max text-xs text-primary px-2 py-1 rounded-full border">{remainingTimeLabel}</div>
        </div>

        {hasProgress && (
          <div className="flex flex-col gap-2">
            <div className="w-full flex items-center justify-between gap-3">
              <div className="text-3xl font-bold">{progress}%</div>

              <Button type="button" variant="default" size="sm" onClick={onAddCategoryClick}>
                <PlusIcon className="size-5" />
                {t('Add category')}
              </Button>
            </div>

            <div className="text-xs text-muted-foreground">
              {t('{{checkedCount}}/{{totalCount}} items packed', { checkedCount, totalCount })}
            </div>

            <Progress value={progress} />
          </div>
        )}
      </section>
    )
  },
)
