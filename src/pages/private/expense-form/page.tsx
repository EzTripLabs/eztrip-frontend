import { getEventsService } from '@/services/event'
import {
  addExpenseFromEventService,
  addExpenseService,
  getExpenseByIdService,
  updateExpenseService,
} from '@/services/expenses'
import { getTripByIdService } from '@/services/trips'
import { useAuthStore } from '@/stores/auth-store'
import { useExpenseFormPageModel } from './page-model'
import { ExpenseFormPageView } from './page-view'

export const ExpenseFormPage = () => {
  const { userSummary } = useAuthStore()

  const props = useExpenseFormPageModel({
    userSummary,
    getTripByIdService,
    getExpenseByIdService,
    getEventsService,
    addExpenseService,
    addExpenseFromEventService,
    updateExpenseService,
  })

  return <ExpenseFormPageView {...props} />
}
