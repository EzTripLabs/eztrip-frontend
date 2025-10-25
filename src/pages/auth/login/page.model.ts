import { useState } from 'react'

export const useLoginPageModel = () => {
  const [state, setState] = useState(0)

  return { state, setState }
}
