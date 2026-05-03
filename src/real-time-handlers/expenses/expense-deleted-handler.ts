import { QueryKeys } from '@/types/query-keys'
import type { IRealTimeHandler } from '..'

export type ExpenseDeletedMessage = {
  expenseId: string
  tripId: string
}

export const expenseDeletedHandler: IRealTimeHandler<ExpenseDeletedMessage> = (payload, { queryClient }) => {
  queryClient.invalidateQueries({ queryKey: [QueryKeys.GetExpenses, payload.tripId] })
  queryClient.removeQueries({ queryKey: [QueryKeys.GetExpenseById, payload.expenseId] })
}
