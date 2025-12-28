import { useCallback, useEffect, useState } from 'react'

export const useHasVerticalScrollbar = <T extends HTMLElement = HTMLElement>() => {
  const [node, setNode] = useState<T | null>(null)
  const [hasScrollbar, setHasScrollbar] = useState(false)

  useEffect(() => {
    const element = node

    if (!element) {
      setHasScrollbar(false)
      return
    }

    const check = () => setHasScrollbar(element.scrollHeight > element.clientHeight)

    check()

    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(check) : null
    resizeObserver?.observe(element)

    const mutationObserver = typeof MutationObserver !== 'undefined' ? new MutationObserver(check) : null
    mutationObserver?.observe(element, { childList: true, subtree: true, characterData: true })

    return () => {
      resizeObserver?.disconnect()
      mutationObserver?.disconnect()
    }
  }, [node])

  const listRef = useCallback((element: T | null) => setNode(element), [])

  return {
    listRef,
    hasScrollbar,
  }
}
