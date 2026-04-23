import { eztripApiUrl } from '@/services/eztrip-api'

export const resolveMediaUrl = (path: string | undefined) => {
  if (!path) {
    return ''
  }

  if (path.startsWith('http')) {
    return path
  }

  return `${eztripApiUrl}/${path}`
}
