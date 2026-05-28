export const getEmailFromToken = (token: string): string | undefined => {
  if (!token) {
    return undefined
  }

  try {
    const payload = token.split('.')[1]

    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))

    return decoded.email
  } catch {
    return undefined
  }
}
