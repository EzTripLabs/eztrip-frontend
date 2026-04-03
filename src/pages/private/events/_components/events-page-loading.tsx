import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/page-header'
import { Skeleton } from '@/components/ui/skeleton'

export const EventsPageLoading = () => {
  const { t } = useTranslation()

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t('Events')} />

      <main className="w-full flex-1 overflow-y-auto">
        <div className="px-4 py-4 flex flex-col gap-6">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i.toString()} className="flex flex-col gap-3">
              <Skeleton className="h-7 w-28 rounded-full" />

              <div className="flex flex-col gap-3">
                {Array.from({ length: 2 }, (_, j) => (
                  <Skeleton key={j.toString()} className="h-28 w-full rounded-2xl" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
