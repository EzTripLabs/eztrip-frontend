import { useEffect, useRef, useState } from 'react'

export const useCountdown = ({
  initialCountInSeconds,
  onReachingZero,
}: {
  initialCountInSeconds: number
  onReachingZero?: () => void
}) => {
  const timerIntervalRef = useRef(0)

  const [secondsRemaining, setSecondsRemaining] = useState(initialCountInSeconds)

  useEffect(() => {
    timerIntervalRef.current = setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev >= 0.1) {
          return prev - 0.1
        }

        return 0
      })
    }, 100)

    return () => {
      clearInterval(timerIntervalRef.current)
    }
  }, [])

  // biome-ignore lint/correctness/useExhaustiveDependencies(onReachingZero): deve executar apenas com a mudança dos segundos para não causar re-render
  useEffect(() => {
    if (secondsRemaining === 0) {
      clearInterval(timerIntervalRef.current)
      onReachingZero?.()
    }
  }, [secondsRemaining])

  return {
    secondsRemaining,
  }
}
