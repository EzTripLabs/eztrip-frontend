import { getEventsService } from '@/services/event'
import { deleteExpenseService, getExpensesService } from '@/services/expenses'
import { getTripByIdService } from '@/services/trips'
import { useAuthStore } from '@/stores/auth-store'
import { useExpensesPageModel } from './page-model'
import { ExpensesPageView } from './page-view'

export const ExpensesPage = () => {
  const { userSummary } = useAuthStore()

  const props = useExpensesPageModel({
    userSummary,
    getTripByIdService,
    getExpensesService,
    getEventsService,
    deleteExpenseService,
  })

  return <ExpensesPageView {...props} />
}
