import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/page-header'
import { Skeleton } from '@/components/ui/skeleton'

export const ProfileEditPageLoading = () => {
  const { t } = useTranslation()

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t('Edit profile')} goBackTo="/profile" />

      <main className="w-full max-w-4xl mx-auto h-full py-4 px-4 overflow-y-auto">
        <div className="h-full flex flex-col gap-6">
          <div className="flex flex-col items-center gap-6">
            <div className="relative inline-flex">
              <Skeleton className="size-40 rounded-full" />

              <Skeleton className="absolute bottom-1 right-1 size-10 rounded-full" />
            </div>

            <div className="w-full flex flex-col gap-2">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          </div>

          <div className="flex flex-col md:flex-row-reverse gap-4 mt-auto">
            <Skeleton className="h-9 w-full md:w-20 rounded-md" />
            <Skeleton className="h-9 w-full md:w-20 rounded-md" />
          </div>
        </div>
      </main>
    </div>
  )
}
