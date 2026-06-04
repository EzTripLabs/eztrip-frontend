import type { QueryClient } from '@tanstack/react-query'
import { QueryKeys } from '@/types/query-keys'
import type { BudgetSummary } from '@/types/trip-types'
import type { IRealTimeHandler } from '..'

export type BudgetUpdatedMessage = {
  tripId: string
  budget: BudgetSummary
}

export const budgetUpdatedHandler: IRealTimeHandler<BudgetUpdatedMessage> = (payload, { queryClient }) => {
  updateBudget(payload, queryClient)
}

const updateBudget = (payload: BudgetUpdatedMessage, queryClient: QueryClient) => {
  const queryKey = [QueryKeys.GetMyBudget, payload.tripId]

  try {
    queryClient.setQueryData<BudgetSummary | null | undefined>(queryKey, () => payload.budget)
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}
