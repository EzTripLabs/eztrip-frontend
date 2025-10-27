import { useState } from 'react'
import { useExampleStore } from '@/stores/example-store'

export const useRegisterPageModel = () => {
  const { count, increment, decrement } = useExampleStore()

  const [state, setState] = useState(0)

  return { state, setState, count, increment, decrement }
}
