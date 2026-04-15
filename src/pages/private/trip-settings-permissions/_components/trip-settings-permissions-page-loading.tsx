import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/page-header'
import { Skeleton } from '@/components/ui/skeleton'

export function TripSettingsPermissionsPageLoading() {
  const { t } = useTranslation()

  return (
    <div className="h-dvh flex md:items-center justify-center">
      <div className="h-full md:max-h-9/10 w-full md:max-w-180 md:p-4 flex flex-col items-center md:bg-card md:border border-border md:rounded-xl shadow-[0px_10px_18px_0px] shadow-black/50">
        <PageHeader title={t('Trip permissions')} goBackTo="/trips/$tripId/settings" />

        <div className="w-full h-full py-4 md:p-2 px-4 flex flex-col gap-6 overflow-y-auto">
          <div className="flex flex-col items-center gap-2">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-8/10" />
          </div>

          <div className="flex flex-col gap-3">
            <Skeleton className="h-4 w-20" />

            <div className="pl-2 flex flex-col gap-2">
              <div className="flex items-center gap-4">
                <Skeleton className="h-3 w-54 mr-auto" />

                <Skeleton className="h-6 w-12" />
              </div>

              <div className="flex items-center gap-4">
                <Skeleton className="h-3 w-28 mr-auto" />

                <Skeleton className="h-6 w-12" />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Skeleton className="h-4 w-16" />

            <div className="pl-2 flex flex-col gap-2">
              <div className="flex items-center gap-4">
                <Skeleton className="h-3 w-32 mr-auto" />

                <Skeleton className="h-6 w-12" />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Skeleton className="h-4 w-18" />

            <div className="pl-2 flex flex-col gap-2">
              <div className="flex items-center gap-4">
                <Skeleton className="h-3 w-28 mr-auto" />

                <Skeleton className="h-6 w-12" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
