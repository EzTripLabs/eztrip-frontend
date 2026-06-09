import { PageHeader } from '@/components/page-header'
import { Skeleton } from '@/components/ui/skeleton'

export const TripPageLoading = () => {
  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader rightComponent={<Skeleton className="size-12 rounded-full shrink-0" />} />

      <main className="w-full flex-1 overflow-y-auto max-w-4xl mx-auto scrollbar-hidden">
        <section className="w-full px-4 pt-4 pb-2">
          <Skeleton className="min-h-36 w-full rounded-2xl" />
        </section>

        <section className="w-full px-4 pb-2 overflow-x-auto max-md:scrollbar-hidden">
          <div className="grid grid-flow-col auto-cols-fr gap-3 max-md:w-full md:grid-flow-row md:grid-cols-5">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i.toString()} className="min-h-24 rounded-xl" />
            ))}
          </div>
        </section>

        <section className="w-full px-4 py-2">
          <Skeleton className="h-40 w-full rounded-2xl" />
        </section>

        <section className="w-full px-4 py-2 pb-6">
          <div className="grid gap-3">
            <Skeleton className="min-h-44 w-full rounded-2xl" />
            <Skeleton className="min-h-44 w-full rounded-2xl" />
            <Skeleton className="min-h-44 w-full rounded-2xl" />
          </div>
        </section>
      </main>
    </div>
  )
}
