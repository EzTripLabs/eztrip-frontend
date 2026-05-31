import type { ParticipantSummary } from './participant-types'

export type BudgetSummary = {
  amount: number
  currency: string
  used: number
  remaining: number
  usedPercent: number
}

export type Trip = {
  id: string
  name: string
  destination: string
  startAt: Date
  endAt: Date
  finished: boolean
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

export type TripSummary = {
  id: string
  name: string
  destination: string
  startAt: Date
  endAt: Date
  finished: boolean
  createdBy: string
  createdAt: Date
  updatedAt: Date
  participants: ParticipantSummary[]
  budget?: BudgetSummary | null
}
