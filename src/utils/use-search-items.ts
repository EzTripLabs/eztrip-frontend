import { useMemo } from 'react'

type UseSearchItemsProps<T> = {
  search: string
  items: T[]
  extractors: ((item: T) => string)[]
}

export const useSearchItems = <T>({ search, items, extractors }: UseSearchItemsProps<T>) => {
  const filteredItems = useMemo(() => {
    const value = search.trim().toLowerCase()

    if (!value) {
      return items
    }

    return items.filter(trip => {
      return extractors.some(extractor => extractor(trip).toLowerCase().includes(value))
    })
  }, [items, search, extractors])

  return {
    filteredItems,
  }
}
