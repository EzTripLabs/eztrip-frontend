import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/page-header'
import { Skeleton } from '@/components/ui/skeleton'

export const ParticipantsPageLoading = () => {
  const { t } = useTranslation()

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t('Participants')} />

      <div className="w-full max-w-4xl p-4 flex flex-col gap-4">
        <section className="flex flex-col items-center gap-3">
          <Skeleton className="h-5 w-44" />

          <div className="w-full flex flex-col gap-3 sm:flex-row">
            <Skeleton className="h-10 w-full flex-1 rounded-md" />
            <Skeleton className="h-10 w-full flex-1 rounded-md" />
          </div>
        </section>

        <Skeleton className="h-10 w-full rounded-md" />

        <section className="flex flex-col gap-2">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i.toString()} className="w-full p-2 grid grid-cols-[48px_1fr_48px] bg-card rounded-[12px]">
              <Skeleton className="size-12 rounded-full" />
              <div className="mx-2 flex flex-col justify-center gap-1">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-12" />
              </div>
              <div className="flex items-center justify-center">
                <Skeleton className="size-8 rounded-md" />
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  )
}
