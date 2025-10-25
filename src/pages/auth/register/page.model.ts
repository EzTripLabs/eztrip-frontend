import { useState } from 'react'

export const useRegisterPageModel = () => {
  const [state, setState] = useState(0)

  return { state, setState }
}
