import type { QueryClient } from '@tanstack/react-query'
import type { ExpenseSummary } from '@/types/expense-types'
import { QueryKeys } from '@/types/query-keys'
import type { IRealTimeHandler } from '..'

export type ExpenseCreatedMessage = {
  tripId: string
  expense: ExpenseSummary
}

export const expenseCreatedHandler: IRealTimeHandler<ExpenseCreatedMessage> = (payload, { queryClient }) => {
  updateExpenses(payload, queryClient)
}

const updateExpenses = (payload: ExpenseCreatedMessage, queryClient: QueryClient) => {
  const queryKey = [QueryKeys.GetExpenses, payload.tripId]

  try {
    queryClient.setQueryData<ExpenseSummary[] | undefined>(queryKey, oldData => {
      if (!oldData) {
        return undefined
      }

      if (oldData.some(expense => expense.id === payload.expense.id)) {
        return oldData
      }

      return [...oldData, payload.expense]
    })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}
