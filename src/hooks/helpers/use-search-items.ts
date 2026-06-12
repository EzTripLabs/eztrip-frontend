import { useMemo } from 'react'
import { useGetLocale } from './use-get-locale'

type UseSearchItemsProps<T> = {
  search: string
  items: T[]
  extractors: ((item: T) => string)[]
  sortExtractor?: (item: T) => string
}

export const useSearchItems = <T>({ search, items, extractors, sortExtractor }: UseSearchItemsProps<T>) => {
  const { locale } = useGetLocale()

  const filteredItems = useMemo(() => {
    const value = search.trim().toLowerCase()

    let result = items

    if (value) {
      result = items.filter(item => extractors.some(extractor => extractor(item).toLowerCase().includes(value)))

      if (sortExtractor) {
        result = [...result].sort((a, b) =>
          sortExtractor(a).localeCompare(sortExtractor(b), locale.code, {
            sensitivity: 'base',
          }),
        )
      }
    }

    return result
  }, [items, search, extractors, sortExtractor, locale.code])

  return {
    filteredItems,
  }
}
