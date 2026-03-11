import { useNavigate } from '@tanstack/react-router'
import { ArrowLeftIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Skeleton } from '@/components/ui/skeleton'

export const PackingPageLoading = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  return (
    <div className="w-full h-dvh flex flex-col items-center">
      <header className="min-h-16 px-4 py-2 w-full grid grid-cols-[24px_1fr_24px] items-center gap-1 border-b border-border">
        <button type="button" onClick={() => navigate({ to: '..' })}>
          <ArrowLeftIcon className="size-6" />
        </button>

        <h1 className="text-center text-xl font-semibold">{t('Packing list')}</h1>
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
