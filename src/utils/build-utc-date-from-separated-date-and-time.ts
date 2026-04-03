import { parse } from 'date-fns'

export const buildUTCDateFromSeparatedDateAndTime = (date: string, time: string) => {
  const parsed = parse(`${date.split('T')[0]} ${time}`, 'yyyy-MM-dd HH:mm', new Date())

  const utcDate = new Date(
    Date.UTC(
      parsed.getUTCFullYear(),
      parsed.getUTCMonth(),
      parsed.getUTCDate(),
      parsed.getUTCHours(),
      parsed.getUTCMinutes(),
      parsed.getUTCSeconds(),
    ),
  ).toISOString()

  return utcDate
}
