import { PageHeader } from '@/components/page-header'
import { Skeleton } from '@/components/ui/skeleton'

export const TripDetailsPageLoading = () => (
  <div className="h-dvh flex md:items-center justify-center">
    <div className="h-full md:max-h-9/10 w-full md:max-w-180 md:p-4 flex flex-col items-center md:bg-card md:border border-border md:rounded-xl shadow-[0px_10px_18px_0px] shadow-black/50">
      <PageHeader title="Trip information" goBackTo="/trips/$tripId/settings" />

      <div className="w-full h-full py-4 md:p-2 px-4 flex flex-col gap-6 overflow-y-auto">
        <div className="flex-1 flex flex-col gap-6">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>

        <div className="flex flex-col gap-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    </div>
  </div>
)
