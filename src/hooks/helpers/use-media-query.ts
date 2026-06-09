import { useMemo, useSyncExternalStore } from 'react'

function getSnapshot(query: string) {
  return () => window.matchMedia(query).matches
}

function getServerSnapshot() {
  return false
}

function subscribe(query: string) {
  return (onStoreChange: () => void) => {
    const mql = window.matchMedia(query)
    mql.addEventListener('change', onStoreChange)
    return () => mql.removeEventListener('change', onStoreChange)
  }
}

export function useMediaQuery(query: string) {
  const subscribeToMedia = useMemo(() => subscribe(query), [query])
  const getCurrentSnapshot = useMemo(() => getSnapshot(query), [query])

  return useSyncExternalStore(subscribeToMedia, getCurrentSnapshot, getServerSnapshot)
}
