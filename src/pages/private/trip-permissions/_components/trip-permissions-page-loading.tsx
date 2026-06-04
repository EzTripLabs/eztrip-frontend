import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/page-header'
import { Skeleton } from '@/components/ui/skeleton'

export function TripPermissionsPageLoading() {
  const { t } = useTranslation()

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t('Trip permissions')} goBackTo="/trips/$tripId/settings" />

      <div className="w-full max-w-xl h-full p-4 flex flex-col gap-10 overflow-y-auto scrollbar-hidden">
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-8/10" />

        {Array.from({ length: 4 }, (_, i) => (
          <div key={i.toString()} className="flex flex-col gap-3">
            <Skeleton className="h-4 w-20" />

            <div className="pl-2 flex flex-col gap-2">
              {Array.from({ length: i === 1 ? 2 : 1 }, (_, j) => (
                <div key={j.toString()} className="flex items-center gap-4">
                  <Skeleton className="h-3 w-54 mr-auto" />
                  <Skeleton className="h-6 w-12 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="flex flex-col md:flex-row-reverse gap-4">
          <Skeleton className="h-9 w-full md:w-20 rounded-md" />
          <Skeleton className="h-9 w-full md:w-20 rounded-md" />
        </div>
      </div>
    </div>
  )
}
