import type { QueryClient } from '@tanstack/react-query'
import type { ExpenseSummary } from '@/types/expense-types'
import { QueryKeys } from '@/types/query-keys'
import type { IRealTimeHandler } from '..'

export type ExpenseUpdatedMessage = {
  tripId: string
  expense: ExpenseSummary
}

export const expenseUpdatedHandler: IRealTimeHandler<ExpenseUpdatedMessage> = (payload, { queryClient }) => {
  updateExpenses(payload, queryClient)
  updateExpenseById(payload, queryClient)
}

const updateExpenses = (payload: ExpenseUpdatedMessage, queryClient: QueryClient) => {
  const queryKey = [QueryKeys.GetExpenses, payload.tripId]

  try {
    queryClient.setQueryData<ExpenseSummary[] | undefined>(queryKey, oldData => {
      if (!oldData) {
        return undefined
      }

      return oldData.map(expense => (expense.id === payload.expense.id ? payload.expense : expense))
    })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}

const updateExpenseById = (payload: ExpenseUpdatedMessage, queryClient: QueryClient) => {
  const queryKey = [QueryKeys.GetExpenseById, payload.expense.id]

  try {
    queryClient.setQueryData<ExpenseSummary | undefined>(queryKey, oldData => {
      if (!oldData) {
        return undefined
      }

      return payload.expense
    })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}
