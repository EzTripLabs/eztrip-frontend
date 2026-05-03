import { QueryKeys } from '@/types/query-keys'
import type { IRealTimeHandler } from '..'

export type ExpenseUpdatedMessage = {
  tripId: string
  expenseId: string
}

export const expenseUpdatedHandler: IRealTimeHandler<ExpenseUpdatedMessage> = (payload, { queryClient }) => {
  queryClient.invalidateQueries({ queryKey: [QueryKeys.GetExpenses, payload.tripId] })
  queryClient.invalidateQueries({ queryKey: [QueryKeys.GetExpenseById, payload.expenseId] })
}
