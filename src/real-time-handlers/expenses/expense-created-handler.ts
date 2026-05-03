import { QueryKeys } from '@/types/query-keys'
import type { IRealTimeHandler } from '..'

export type ExpenseCreatedMessage = {
  tripId: string
  expenseId: string
}

export const expenseCreatedHandler: IRealTimeHandler<ExpenseCreatedMessage> = (payload, { queryClient }) => {
  queryClient.invalidateQueries({ queryKey: [QueryKeys.GetExpenses, payload.tripId] })
}
