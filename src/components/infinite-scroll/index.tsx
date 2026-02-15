import { type Ref, useEffect, useRef } from 'react'
import { Spinner } from '../ui/spinner'

type InfiniteScrollProps = {
  hasMore: boolean
  isLoading: boolean
  isFetchingNextPage: boolean
  onLoadMore: () => void
  children: React.ReactNode
  loader?: React.ReactNode
  rootMargin?: string
  className?: string
  ref: Ref<HTMLDivElement>
}

export const InfiniteScroll = ({
  hasMore,
  isLoading,
  isFetchingNextPage,
  onLoadMore,
  children,
  loader,
  rootMargin = '200px',
  className,
  ref,
}: InfiniteScrollProps) => {
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!hasMore || isLoading) {
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isFetchingNextPage) {
          onLoadMore()
        }
      },
      { rootMargin },
    )

    const sentinel = sentinelRef.current

    if (sentinel) {
      observer.observe(sentinel)
    }

    return () => {
      if (sentinel) {
        observer.unobserve(sentinel)
      }
    }
  }, [hasMore, isLoading, isFetchingNextPage, onLoadMore, rootMargin])

  return (
    <div ref={ref} className={className}>
      {children}

      {hasMore && <div ref={sentinelRef} />}

      {(isFetchingNextPage || isLoading) &&
        (loader ?? (
          <div className="w-full py-2 flex justify-center">
            <Spinner />
          </div>
        ))}
    </div>
  )
}
