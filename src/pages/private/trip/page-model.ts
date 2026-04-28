import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { type LogoutService } from '@/services/auth'
import type { GenerateEventsService, GetEventsService } from '@/services/event'
import type { GetExpensesService } from '@/services/expenses'
import type { GetPackingListService } from '@/services/packing-lists'
import type { GetTripByIdService } from '@/services/trips'
import type { ChangeLanguageService } from '@/services/users'
import type { EventSummary } from '@/types/event-types'
import type { ExpenseSummary } from '@/types/expense-types'
import type { PackingList } from '@/types/packing.types'
import { QueryKeys } from '@/types/query-keys'
import type { TripSummary } from '@/types/trip-types'
import type { UserSummary } from '@/types/user-types'
import { getRemainingTimeLabel } from '@/utils/get-remaining-time-label'

export type TripPhase = 'pre_trip' | 'in_trip' | 'post_trip'

export type DynamicFeedHeroVariant =
  | 'event-upcoming'
  | 'event-empty'
  | 'event-latest'
  | 'packing-empty'
  | 'packing-progress'
  | 'packing-complete'
  | 'expense-empty'
  | 'expense-latest'

export type PackingFeedSummary = {
  hasStarted: boolean
  totalCount: number
  checkedCount: number
  remainingCount: number
  isCompleted: boolean
}
// import { useMutation, useQuery } from '@tanstack/react-query'
// import { useNavigate, useParams } from '@tanstack/react-router'
// import { useTranslation } from 'react-i18next'
// import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
// import { type LogoutService } from '@/services/auth'
// import type { GetTripByIdService } from '@/services/trips'
// import type { ChangeLanguageService } from '@/services/users'
// import { QueryKeys } from '@/types/query-keys'
// import type { UserSummary } from '@/types/user-types'

type UseTripPageModelProps = {
  userSummary: UserSummary

  // Services
  getTripByIdService: GetTripByIdService
  getExpensesService: GetExpensesService
  getEventsService: GetEventsService
  getPackingListService: GetPackingListService
  generateEventsService: GenerateEventsService
  changeLanguageService: ChangeLanguageService
  changeLanguageState: (language: string) => void
  logoutService: LogoutService
  clearAuthState: () => void
}

const ONE_DAY_IN_MS = 1000 * 60 * 60 * 24
const ONE_WEEK_IN_MS = ONE_DAY_IN_MS * 7

const sortByDateAsc = <T extends { startAt: string }>(items: T[]) => {
  return [...items].sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime())
}

const sortByDateDesc = <T extends { createdAt: string }>(items: T[]) => {
  return [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export const getTripPhase = (tripSummary: TripSummary | undefined, now = new Date()): TripPhase => {
  if (!tripSummary) {
    return 'pre_trip'
  }

  const tripStart = new Date(tripSummary.startAt)
  const tripEnd = new Date(tripSummary.endAt)

  if (now < tripStart) {
    return 'pre_trip'
  }

  if (now <= tripEnd) {
    return 'in_trip'
  }

  return 'post_trip'
}

export const getNextEvent = (events: EventSummary[], now = new Date()) => {
  return sortByDateAsc(events).find(event => new Date(event.startAt) >= now) ?? null
}

export const getLastEvent = (events: EventSummary[], now = new Date()) => {
  return (
    events
      .filter(event => new Date(event.startAt) < now)
      .sort((a, b) => new Date(b.startAt).getTime() - new Date(a.startAt).getTime())
      .at(0) ?? null
  )
}

export const getLatestExpense = (expenses: ExpenseSummary[]) => {
  return sortByDateDesc(expenses).at(0) ?? null
}

export const getPackingFeedSummary = (packingList: PackingList | undefined): PackingFeedSummary => {
  const titledItems =
    packingList?.categories.flatMap(category => category.items).filter(item => item.title.trim().length > 0) ?? []
  const checkedCount = titledItems.filter(item => item.checked).length
  const totalCount = titledItems.length
  const remainingCount = Math.max(totalCount - checkedCount, 0)
  const hasStarted = (packingList?.categories.length ?? 0) > 0

  return {
    hasStarted,
    totalCount,
    checkedCount,
    remainingCount,
    isCompleted: hasStarted && totalCount > 0 && remainingCount === 0,
  }
}

export const getDynamicFeedHeroVariant = ({
  tripSummary,
  nextEvent,
  lastEvent,
  latestExpense,
  packingSummary,
  now = new Date(),
}: {
  tripSummary: TripSummary | undefined
  nextEvent: EventSummary | null
  lastEvent: EventSummary | null
  latestExpense: ExpenseSummary | null
  packingSummary: PackingFeedSummary
  now?: Date
}): DynamicFeedHeroVariant => {
  const tripPhase = getTripPhase(tripSummary, now)
  const tripStart = tripSummary ? new Date(tripSummary.startAt) : null
  const timeUntilTripStart = tripStart ? tripStart.getTime() - now.getTime() : null
  const isTripSoon = timeUntilTripStart !== null && timeUntilTripStart >= 0 && timeUntilTripStart <= ONE_WEEK_IN_MS

  if (nextEvent) {
    return 'event-upcoming'
  }

  if (!packingSummary.hasStarted && (tripPhase === 'in_trip' || isTripSoon)) {
    return 'packing-empty'
  }

  if (!lastEvent && (tripPhase === 'in_trip' || isTripSoon)) {
    return 'event-empty'
  }

  if (!latestExpense && tripPhase !== 'post_trip') {
    return 'expense-empty'
  }

  if (packingSummary.isCompleted) {
    return 'packing-complete'
  }

  if (packingSummary.hasStarted && packingSummary.remainingCount > 0) {
    return 'packing-progress'
  }

  if (latestExpense) {
    return 'expense-latest'
  }

  if (lastEvent) {
    return 'event-latest'
  }

  return 'event-empty'
}

export const useTripPageModel = ({
  userSummary,
  getTripByIdService,
  getExpensesService,
  getEventsService,
  getPackingListService,
  generateEventsService,
  changeLanguageService,
  changeLanguageState,
  logoutService,
  clearAuthState,
}: UseTripPageModelProps) => {
  const navigate = useNavigate()
  const { i18n, t } = useTranslation()
  const { errorHandler } = useErrorHandler()
  const queryClient = useQueryClient()

  const { tripId } = useParams({ from: '/private/trips/$tripId' })

  const { data: tripSummary, isLoading: isTripLoading } = useQuery({
    queryKey: [QueryKeys.GetTripById, tripId],
    queryFn: ({ signal }) => getTripByIdService(tripId, signal),
    enabled: !!tripId,
  })

  const { data: expenses = [], isLoading: isExpensesLoading } = useQuery({
    queryKey: [QueryKeys.GetExpenses, tripId],
    queryFn: ({ signal }) => getExpensesService({ tripId }, signal),
    enabled: !!tripId,
  })

  const { data: events = [], isLoading: isEventsLoading } = useQuery({
    queryKey: [QueryKeys.GetEvents, tripId],
    queryFn: ({ signal }) => getEventsService(tripId, signal),
    enabled: !!tripId,
  })

  const { data: packingList, isLoading: isPackingListLoading } = useQuery({
    queryKey: [QueryKeys.GetPackingList, tripId],
    queryFn: ({ signal }) => getPackingListService(tripId, signal),
    enabled: !!tripId,
  })

  const { mutateAsync: generateEvents, isPending: isGeneratingEvents } = useMutation({
    mutationFn: () => generateEventsService(tripId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
      toast.success(t('Event generated successfully'))
    },
    onError: errorHandler,
  })

  const { mutateAsync: logout } = useMutation({
    mutationFn: logoutService,
    onMutate: () => {
      clearAuthState()
      navigate({ to: '/login' })
    },
    onError: errorHandler,
  })

  const { mutateAsync: changeLanguage } = useMutation({
    mutationFn: changeLanguageService,
    onMutate: variables => {
      i18n.changeLanguage(variables.language)
      changeLanguageState(variables.language)
    },
    onError: errorHandler,
  })

  const nextEvent = useMemo(() => getNextEvent(events), [events])

  const lastEvent = useMemo(() => getLastEvent(events), [events])

  const latestExpense = useMemo(() => getLatestExpense(expenses), [expenses])

  const packingSummary = useMemo(() => getPackingFeedSummary(packingList), [packingList])

  const dynamicFeedHeroVariant = useMemo(
    () =>
      getDynamicFeedHeroVariant({
        tripSummary,
        nextEvent,
        lastEvent,
        latestExpense,
        packingSummary,
      }),
    [tripSummary, nextEvent, lastEvent, latestExpense, packingSummary],
  )

  const remainingTimeLabel = useMemo(() => getRemainingTimeLabel(tripSummary, t), [tripSummary, t])

  const isDynamicFeedLoading = isExpensesLoading || isEventsLoading || isPackingListLoading
  const isTripPageLoading = isTripLoading || isDynamicFeedLoading

  return {
    userSummary,
    tripSummary,
    isTripLoading: isTripPageLoading,
    changeLanguage,
    logout,
    nextEvent,
    lastEvent,
    generateEvents,
    isGeneratingEvents,
    latestExpense,
    packingSummary,
    remainingTimeLabel,
    dynamicFeedHeroVariant,
  }
}
