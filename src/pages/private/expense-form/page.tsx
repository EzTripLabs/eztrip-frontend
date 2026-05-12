import { useParams, useSearch } from '@tanstack/react-router'
import { getEventsService } from '@/services/event'
import { addExpenseService, getExpenseByIdService, updateExpenseService } from '@/services/expenses'
import { getTripByIdService } from '@/services/trips'
import { useAuthStore } from '@/stores/auth-store'
import { useExpenseFormPageModel } from './page-model'
import { ExpenseFormPageView } from './page-view'

type ExpenseFormPageProps = {
  tripId: string
  expenseId?: string
  eventId?: string
}

const ExpenseFormPage = ({ tripId, expenseId, eventId }: ExpenseFormPageProps) => {
  const { userSummary } = useAuthStore()

  const props = useExpenseFormPageModel({
    tripId,
    expenseId,
    eventId,
    userSummary,
    getTripByIdService,
    getExpenseByIdService,
    getEventsService,
    addExpenseService,
    updateExpenseService,
  })

  return <ExpenseFormPageView {...props} />
}

export const AddExpensePage = () => {
  const { tripId } = useParams({ from: '/private/trips/$tripId/expenses/add' })
  const { eventId } = useSearch({ from: '/private/trips/$tripId/expenses/add' })
  return <ExpenseFormPage tripId={tripId} eventId={eventId} />
}

export const EditExpensePage = () => {
  const { tripId, expenseId } = useParams({ from: '/private/trips/$tripId/expenses/$expenseId/edit' })
  const { eventId } = useSearch({ from: '/private/trips/$tripId/expenses/$expenseId/edit' })
  return <ExpenseFormPage tripId={tripId} expenseId={expenseId} eventId={eventId} />
}
