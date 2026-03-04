import { Skeleton } from '@/components/ui/skeleton'

export const PackingPageLoading = () => {
  return (
    <div className="w-full h-dvh flex flex-col items-center">
      <header className="min-h-16 px-4 py-2 w-full flex items-center justify-start border-b border-border">
        <div className="flex items-center gap-2 w-full max-w-50">
          <Skeleton className="size-6" />
          <Skeleton className="h-5 w-38" />
        </div>
      </header>

      <main className="w-full p-4 flex flex-col gap-4 overflow-y-hidden">
        <section className="w-full flex flex-col gap-3 bg-card rounded-2xl p-4 shadow-sm">
          <div className="w-full flex items-center justify-between gap-2">
            <Skeleton className="h-4 w-35" />
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
        </section>

        <section className="w-full flex flex-col gap-3 bg-card rounded-2xl p-4 shadow-sm">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </section>

        <div className="h-full flex flex-col gap-4 overflow-y-auto pb-2">
          {Array.from({ length: 2 }, (_, i) => (
            <section key={i.toString()} className="w-full flex flex-col gap-3 bg-card rounded-2xl p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <Skeleton className="size-5" />
                <Skeleton className="h-4 w-30" />
              </div>
              <Skeleton className="h-13 w-full" />
              <Skeleton className="h-13 w-full" />
            </section>
          ))}
        </div>
      </main>
    </div>
  )
}
