import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/page-header'
import { Skeleton } from '@/components/ui/skeleton'

export const TripDetailsPageLoading = () => {
  const { t } = useTranslation()

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t('Trip informations')} goBackTo="/trips/$tripId/settings" />

      <div className="w-full max-w-4xl h-full p-4 flex flex-col gap-10 overflow-y-auto">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-10 w-full rounded-md" />
          </div>

          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-10 w-full rounded-md" />
          </div>

          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-14" />
            <Skeleton className="h-10 w-full rounded-md" />
          </div>
        </div>

        <div className="flex flex-col md:flex-row-reverse gap-4">
          <Skeleton className="h-9 w-full md:w-20 rounded-md" />
          <Skeleton className="h-9 w-full md:w-20 rounded-md" />
        </div>
      </div>
    </div>
  )
}
