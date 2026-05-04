import { PageHeader } from '@/components/page-header'
import { Skeleton } from '@/components/ui/skeleton'

export const TripPageLoading = () => {
  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-auto">
      <PageHeader rightComponent={<Skeleton className="size-12 rounded-full shrink-0" />} />

      <section className="w-full px-4 pt-4 pb-2">
        <Skeleton className="min-h-36 w-full rounded-2xl" />
      </section>

      <section className="min-h-24 w-full px-4 pb-2 overflow-x-auto max-sm:scrollbar-hidden">
        <div className="min-h-24 w-max grid auto-cols-fr grid-flow-col gap-3">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i.toString()} className="min-h-24 min-w-30" />
          ))}
        </div>
      </section>

      <section className="w-full px-4 py-2">
        <Skeleton className="h-40 w-full rounded-2xl" />
      </section>

      <section className="w-full px-4 py-2 flex flex-col gap-3">
        <Skeleton className="min-h-44 w-full rounded-2xl" />
        <Skeleton className="min-h-44 w-full rounded-2xl" />
        <Skeleton className="min-h-44 w-full rounded-2xl" />
      </section>
    </div>
  )
}
