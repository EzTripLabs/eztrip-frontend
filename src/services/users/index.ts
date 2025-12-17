import { httpClient } from '../http-client'

type ChangeLanguageRequest = {
  language: string
}
export type ChangeLanguageService = (body: ChangeLanguageRequest) => Promise<void>

export const changeLanguageService: ChangeLanguageService = async body => {
  await httpClient.post('/users/change-language', body)
}
