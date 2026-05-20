import type { QueryClient } from '@tanstack/react-query'
import type { ExpenseSummary } from '@/types/expense-types'
import { QueryKeys } from '@/types/query-keys'
import type { IRealTimeHandler } from '..'

export type ExpenseDeletedMessage = {
  expenseId: string
  tripId: string
}

export const expenseDeletedHandler: IRealTimeHandler<ExpenseDeletedMessage> = (payload, { queryClient }) => {
  updateExpenses(payload, queryClient)

  queryClient.removeQueries({ queryKey: [QueryKeys.GetExpenseById, payload.expenseId] })
}

const updateExpenses = (payload: ExpenseDeletedMessage, queryClient: QueryClient) => {
  const queryKey = [QueryKeys.GetExpenses, payload.tripId]

  try {
    queryClient.setQueryData<ExpenseSummary[] | undefined>(queryKey, oldData => {
      if (!oldData) {
        return undefined
      }

      return oldData.filter(expense => expense.id !== payload.expenseId)
    })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}
