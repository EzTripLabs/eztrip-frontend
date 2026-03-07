import {
  createExpenseService,
  deleteExpenseService,
  getExpensesService,
  updateExpenseService,
} from '@/services/expenses'
import { useAuthStore } from '@/stores/auth-store'
import { useExpensesPageModel } from './page-model'
import { ExpensesPageView } from './page-view'

export const ExpensesPage = () => {
  const { userSummary } = useAuthStore()

  const props = useExpensesPageModel({
    userSummary,
    getExpensesService,
    createExpenseService,
    deleteExpenseService,
    updateExpenseService,
  })

  return <ExpensesPageView {...props} />
}
