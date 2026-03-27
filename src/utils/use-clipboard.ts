import { toast } from 'sonner'

export function useClipboard() {
  const copy = async (text: string) => {
    if (!navigator.clipboard) {
      return false
    }

    try {
      await navigator.clipboard.writeText(text)
      toast.success('Copied')
      return true
    } catch {
      toast.error('It was not possible to copy')
      return false
    }
  }

  return { copy }
}
