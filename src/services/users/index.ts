import { eztripApi } from '../eztrip-api'

type ChangeLanguageRequest = {
  language: string
}
export type ChangeLanguageService = (body: ChangeLanguageRequest) => Promise<void>

export const changeLanguageService: ChangeLanguageService = async body => {
  await eztripApi.post('/users/change-language', body)
}
