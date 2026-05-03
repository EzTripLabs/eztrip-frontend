import { parse } from 'date-fns'

export const buildUTCDateFromSeparatedDateAndTime = (date: string, time: string) => {
  const parsed = parse(`${date.split('T')[0]} ${time}`, 'yyyy-MM-dd HH:mm', new Date())

  // Use local getters: o input do usuário é tratado como horário naive (sem fuso),
  // getUTC* em uma data local causaria double-offset
  const utcDate = new Date(
    Date.UTC(
      parsed.getFullYear(),
      parsed.getMonth(),
      parsed.getDate(),
      parsed.getHours(),
      parsed.getMinutes(),
      parsed.getSeconds(),
    ),
  ).toISOString()

  return utcDate
}
