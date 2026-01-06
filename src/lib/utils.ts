export const MONTHS = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
] as const

export const MONTHS_SHORT = [
  'Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн',
  'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'
] as const

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate()
}

export function formatDate(year: number, month: number, day: number): string {
  return `${day.toString().padStart(2, '0')}.${(month + 1).toString().padStart(2, '0')}.${year}`
}

export function formatCurrency(amount: number): string {
  return amount.toLocaleString('ru-RU')
}

export function getAvailableYears(startYear: number): number[] {
  const currentYear = new Date().getFullYear()
  const years: number[] = []
  for (let y = startYear; y <= currentYear; y++) {
    years.push(y)
  }
  return years
}

export function getDayStatus(
  year: number,
  month: number,
  day: number
): 'today' | 'past' | 'future' {
  const today = new Date()
  const targetDate = new Date(year, month, day)
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())

  if (targetDate.getTime() === todayStart.getTime()) {
    return 'today'
  }
  
  return targetDate < todayStart ? 'past' : 'future'
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ')
}
