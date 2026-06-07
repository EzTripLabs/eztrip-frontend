import type { HubConnection } from '@microsoft/signalr'
import { useLocation } from '@tanstack/react-router'
import { useEffect, useMemo, useRef } from 'react'

const tripPathRegex = /^\/trips\/([^/]+)(?:\/|$)/
const ignoredTripPathSegments = new Set(['create'])

const getTripIdFromPathname = (pathname: string) => {
  const tripId = pathname.match(tripPathRegex)?.[1]

  if (!tripId || ignoredTripPathSegments.has(tripId)) {
    return undefined
  }

  return decodeURIComponent(tripId)
}

export const useTripGroupSubscription = (connection: HubConnection | null) => {
  const location = useLocation()
  const joinedTripIdsRef = useRef(new Set<string>())
  const tripId = useMemo(() => getTripIdFromPathname(location.pathname), [location.pathname])

  useEffect(() => {
    if (!connection || !tripId || joinedTripIdsRef.current.has(tripId)) {
      return
    }

    joinedTripIdsRef.current.add(tripId)

    connection.invoke('JoinTripGroupAsync', tripId).catch(error => {
      joinedTripIdsRef.current.delete(tripId)
      console.error(error)
    })
  }, [connection, tripId])
}
