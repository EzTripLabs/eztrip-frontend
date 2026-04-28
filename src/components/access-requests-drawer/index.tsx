import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowUpRightSquareIcon, CheckIcon, UsersIcon, XIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'
import { Separator } from '@/components/ui/separator'
import { useGetAccessRequests } from '@/hooks/actions/use-get-access-requests'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import { useHasVerticalScrollbar } from '@/hooks/helpers/use-has-vertical-scrollbar'
import { cn } from '@/lib/utils'
import { acceptAccessRequestService, rejectAccessRequestService } from '@/services/access-requests'
import type { AccessRequestSummary } from '@/types/access-request-types'
import { QueryKeys } from '@/types/query-keys'
import { resolveMediaUrl } from '@/utils/resolve-media-url'
import { Button } from '../ui/button'
import { Item, ItemTitle } from '../ui/item'
import { Skeleton } from '../ui/skeleton'

type AccessRequestsDrawerProps = {
  tripId: string
  defaultOpen?: boolean
}

export function AccessRequestsDrawer({ tripId, defaultOpen }: AccessRequestsDrawerProps) {
  const { t } = useTranslation()
  const { listRef, hasScrollbar } = useHasVerticalScrollbar()
  const { accessRequests, isLoading } = useGetAccessRequests({ tripId })

  const { errorHandler } = useErrorHandler()

  const queryClient = useQueryClient()

  const acceptMutation = useMutation({
    mutationFn: acceptAccessRequestService,

    onMutate: async ({ accessRequestId }) => {
      await queryClient.cancelQueries({
        queryKey: [QueryKeys.GetAccessRequests, tripId],
      })

      const previousRequests = queryClient.getQueryData<AccessRequestSummary[]>([QueryKeys.GetAccessRequests, tripId])

      const newParticipantName = previousRequests?.find(request => request.id === accessRequestId)?.requesterName

      queryClient.setQueryData<AccessRequestSummary[]>(
        [QueryKeys.GetAccessRequests, tripId],
        old => old?.filter(request => request.id !== accessRequestId) ?? [],
      )

      return { previousRequests, newParticipantName }
    },

    onError: (error, _variables, context) => {
      if (context?.previousRequests) {
        queryClient.setQueryData([QueryKeys.GetAccessRequests, tripId], context.previousRequests)
      }

      errorHandler(error)
    },

    onSuccess: (_data, _variables, context) => {
      if (context?.newParticipantName) {
        toast.success(
          t('{{name}} is now part of the trip!', {
            name: context.newParticipantName,
          }),
        )
      }
    },
  })

  const rejectMutation = useMutation({
    mutationFn: rejectAccessRequestService,

    onMutate: async ({ accessRequestId }) => {
      await queryClient.cancelQueries({
        queryKey: [QueryKeys.GetAccessRequests, tripId],
      })

      const previousRequests = queryClient.getQueryData<AccessRequestSummary[]>([QueryKeys.GetAccessRequests, tripId])

      queryClient.setQueryData<AccessRequestSummary[]>(
        [QueryKeys.GetAccessRequests, tripId],
        old => old?.filter(request => request.id !== accessRequestId) ?? [],
      )

      return { previousRequests }
    },

    onError: (error, _variables, context) => {
      if (context?.previousRequests) {
        queryClient.setQueryData([QueryKeys.GetAccessRequests, tripId], context.previousRequests)
      }

      errorHandler(error)
    },
  })

  const handleAcceptAccessRequest = (accessRequestId: string) => {
    acceptMutation.mutate({ tripId, accessRequestId })
  }

  const handleRejectAccessRequest = (accessRequestId: string) => {
    rejectMutation.mutate({ tripId, accessRequestId })
  }

  const requestsCount = accessRequests?.length ?? 0

  return (
    <Drawer defaultOpen={defaultOpen}>
      {requestsCount > 0 && (
        <DrawerTrigger className="relative" asChild>
          <Item className="w-full p-3 flex items-center justify-between gap-2 bg-card rounded-sm aria-expanded:hidden">
            <ItemTitle className="text-base">
              {t('{{count}} Pending access requests', { count: requestsCount })}
            </ItemTitle>

            <ArrowUpRightSquareIcon className="size-6 animate-pulse" />
          </Item>
        </DrawerTrigger>
      )}

      <DrawerContent className="min-h-1/2 w-full px-4 pt-5 pb-6 flex flex-col items-center">
        <DrawerHeader className="p-0 pt-4 flex flex-row items-center justify-between gap-2">
          <DrawerTitle className="text-2xl font-normal">{t('Access requests')}</DrawerTitle>
        </DrawerHeader>

        <Separator className="mt-4" />

        {isLoading && (
          <div className="pt-4 w-full flex flex-col gap-4 overflow-hidden">
            {Array.from({ length: 3 }, (_, i) => (
              <AccessRequestItemSkeleton key={i.toString()} />
            ))}
          </div>
        )}

        {!isLoading && accessRequests.length === 0 && (
          <div className="w-full flex-1 flex flex-col gap-2 items-center justify-center">
            <UsersIcon className="size-12 text-muted-foreground" />

            <span className="text-muted-foreground">{t('No access request found')}</span>
          </div>
        )}

        {!isLoading && accessRequests.length > 0 && (
          <section
            ref={listRef}
            className={cn('pt-4 w-full flex flex-col gap-4 overflow-y-auto', hasScrollbar && 'sm:pr-2')}
          >
            {accessRequests.map(accessRequest => (
              <AccessRequestItem
                key={accessRequest.id}
                accessRequest={accessRequest}
                onAccept={() => handleAcceptAccessRequest(accessRequest.id)}
                onReject={() => handleRejectAccessRequest(accessRequest.id)}
              />
            ))}
          </section>
        )}
      </DrawerContent>
    </Drawer>
  )
}

type AccessRequestItemProps = {
  accessRequest: AccessRequestSummary
  onAccept: () => void
  onReject: () => void
}

const AccessRequestItem = ({ accessRequest, onAccept, onReject }: AccessRequestItemProps) => {
  const { t } = useTranslation()
  const { formatDate } = useFormatDate()

  return (
    <div className="w-full grid grid-cols-[auto_1fr_auto] items-center gap-2">
      <Avatar className="size-10 text-xs">
        <AvatarImage src={resolveMediaUrl(accessRequest?.requesterAvatar.url)} alt={accessRequest?.requesterName} />

        <AvatarFallback style={{ backgroundColor: accessRequest?.requesterAvatar.color }}>
          {accessRequest?.requesterAvatar.initials}
        </AvatarFallback>
      </Avatar>

      <div className="flex flex-col gap-1">
        <span className="text-sm text-card-foreground">{accessRequest.requesterName}</span>

        <time className="text-xs text-muted-foreground">
          {t('Requested at {{dateTime}}', { dateTime: formatDate(accessRequest.requestedAt, 'Pp') })}
        </time>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="default" size="icon" onClick={onAccept}>
          <CheckIcon />
        </Button>

        <Button variant="secondary" size="icon" onClick={onReject}>
          <XIcon />
        </Button>
      </div>
    </div>
  )
}

const AccessRequestItemSkeleton = () => {
  return (
    <div className="w-full grid grid-cols-[auto_1fr_auto] items-center gap-2">
      <Skeleton className="size-10 rounded-full" />

      <div className="flex flex-col gap-1">
        <Skeleton className="w-6/10 h-4" />

        <Skeleton className="w-8/10 h-3" />
      </div>

      <div className="flex items-center gap-2">
        <Skeleton className="size-9 rounded-full" />

        <Skeleton className="size-9 rounded-full" />
      </div>
    </div>
  )
}
