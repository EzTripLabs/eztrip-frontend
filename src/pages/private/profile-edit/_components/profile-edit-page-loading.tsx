import { Skeleton } from '@/components/ui/skeleton'

export const ProfileEditPageLoading = () => {
  return (
    <div className="h-dvh flex md:items-center justify-center">
      <div className="md:max-h-9/10 w-full md:max-w-180 flex flex-col items-center md:bg-card md:border border-border md:rounded-xl shadow-[0px_10px_18px_0px] shadow-black/50">
        <div className="h-16 w-full flex items-center justify-center border-b border-border">
          <Skeleton className="h-5 w-32" />
        </div>

        <div className="w-full h-full p-4 flex flex-col gap-10 overflow-y-auto">
          <div className="flex flex-col items-center gap-4">
            <Skeleton className="size-40 rounded-full" />
          </div>

          <div className="flex-1 flex flex-col gap-2">
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-10 w-full" />
          </div>

          <div className="flex flex-col gap-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    </div>
  )
}
