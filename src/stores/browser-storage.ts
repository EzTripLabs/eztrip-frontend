type BrowserStorage = {
  set<T>(key: string, value: T): void
  get<T>(key: string): T | null
  getOrDefault<T>(key: string, defaultValue: T): T
  remove(key: string): void
  clear(): void
  has(key: string): boolean
}

const PREFIX = 'eztrip:'

function buildKey(key: string): string {
  return `${PREFIX}${key}`
}

export const browserStorage: BrowserStorage = {
  set<T>(key: string, value: T): void {
    try {
      const serialized = JSON.stringify(value)
      localStorage.setItem(buildKey(key), serialized)
    } catch (error) {
      console.error('browserStorage.set error:', error)
    }
  },

  get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(buildKey(key))
      if (!item) {
        return null
      }

      return JSON.parse(item) as T
    } catch (error) {
      console.error('browserStorage.get error:', error)
      return null
    }
  },

  getOrDefault<T>(key: string, defaultValue: T): T {
    const value = this.get<T>(key)
    return value ?? defaultValue
  },

  remove(key: string): void {
    try {
      localStorage.removeItem(buildKey(key))
    } catch (error) {
      console.error('browserStorage.remove error:', error)
    }
  },

  has(key: string): boolean {
    return localStorage.getItem(buildKey(key)) !== null
  },

  clear(): void {
    try {
      const keys = Object.keys(localStorage).filter(key => key.startsWith(PREFIX))

      for (const key of keys) {
        localStorage.removeItem(key)
      }
    } catch (error) {
      console.error('browserStorage.clear error:', error)
    }
  },
}
