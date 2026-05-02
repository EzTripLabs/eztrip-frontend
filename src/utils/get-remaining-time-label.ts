import type { TFunction } from 'i18next'
import type { TripSummary } from '@/types/trip-types'

export const getRemainingTimeLabel = (tripSummary: TripSummary | undefined, t: TFunction, now = new Date()) => {
  if (!tripSummary?.startAt || !tripSummary?.endAt) {
    return t('No date')
  }

  const startDate = new Date(tripSummary.startAt)
  const endDate = new Date(tripSummary.endAt)
  const HOUR_IN_MS = 1000 * 60 * 60
  const DAY_IN_MS = HOUR_IN_MS * 24

  const formatDiff = (ms: number) => {
    const days = Math.floor(ms / DAY_IN_MS)

    if (days >= 1) {
      return t('{{count}} {{unit}}', {
        count: days,
        unit: days > 1 ? t('days') : t('day'),
      })
    }

    const hours = Math.max(1, Math.floor(ms / HOUR_IN_MS))
    return t('{{count}} {{unit}}', {
      count: hours,
      unit: hours > 1 ? t('hours') : t('hour'),
    })
  }

  if (now < startDate) {
    return t('{{time}} left', { time: formatDiff(startDate.getTime() - now.getTime()) })
  }

  if (now <= endDate) {
    return t('In progress · {{time}} to end', { time: formatDiff(endDate.getTime() - now.getTime()) })
  }

  return t('Trip ended')
}
