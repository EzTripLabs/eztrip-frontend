import { defaultQueryClient } from '@/lib/query-client'
import { browserStorage } from '@/stores/browser-storage'
import type { UserSummary } from '@/types/user-types'
import { eztripApi } from '../eztrip-api'

type ChangeLanguageRequest = {
  language: string
}
export type ChangeLanguageService = (body: ChangeLanguageRequest) => Promise<void>

export const changeLanguageService: ChangeLanguageService = async body => {
  await eztripApi.post('/users/change-language', body)
}

type UpdateUserProfileRequest = {
  name: string
  avatar: {
    imageTempPath?: string | null
    deleteImage?: boolean
  }
}

export type UpdateUserProfileService = (body: UpdateUserProfileRequest) => Promise<UserSummary>

export const updateUserProfileService: UpdateUserProfileService = async body => {
  const { data } = await eztripApi.put('/users/profile', body)

  return data
}

export type DeleteAccountService = () => Promise<void>

export const deleteAccountService: DeleteAccountService = async () => {
  browserStorage.remove('logged-in')

  defaultQueryClient.clear()

  await eztripApi.delete('/users/account')
}
