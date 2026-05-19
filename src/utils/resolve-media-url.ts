import { eztripApiUrl } from '@/services/eztrip-api'

export const resolveMediaUrl = (path: string | undefined, updatedAt?: string | null) => {
  if (!path) {
    return ''
  }

  if (path.startsWith('http')) {
    return path
  }

  const url = `${eztripApiUrl}/${path}`

  if (updatedAt) {
    return `${url}?t=${encodeURIComponent(updatedAt)}`
  }

  return url
}
