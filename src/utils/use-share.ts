export const useShare = () => {
  const share = async ({ title, text, url }: ShareData) => {
    if (!navigator.share) {
      return false
    }

    try {
      await navigator.share({ title, text, url })
      return true
    } catch {
      return false
    }
  }

  return { share, canShare: !!navigator.share }
}
