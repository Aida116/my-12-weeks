const DAY_MS = 86400000

const WEEKDAY_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

export function isoDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayISO(): string {
  try {
    if (import.meta.env.DEV) {
      const override = window.sessionStorage.getItem('my12weeks-dev-today')
      if (override && /^\d{4}-\d{2}-\d{2}$/.test(override)) return override
    }
  } catch {
    // подкладка снимков недоступна — живая дата с устройства
  }
  return isoDate(new Date())
}

export function dateFromISO(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function addDays(iso: string, days: number): string {
  const date = dateFromISO(iso)
  date.setDate(date.getDate() + days)
  return isoDate(date)
}

// пн = 0 … вс = 6
export function weekdayIndex(iso: string): number {
  return (dateFromISO(iso).getDay() + 6) % 7
}

export function weekStartISO(iso: string): string {
  return addDays(iso, -weekdayIndex(iso))
}

export function daysBetween(fromISO: string, toISO: string): number {
  return Math.round((dateFromISO(toISO).getTime() - dateFromISO(fromISO).getTime()) / DAY_MS)
}

export function dayLabel(iso: string): string {
  const date = dateFromISO(iso)
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${WEEKDAY_SHORT[weekdayIndex(iso)]} ${day}.${month}`
}

const MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
]

// «8 декабря» — без года: цикл живёт меньше года
export function dateLabelRu(iso: string): string {
  const [, month, day] = iso.split('-').map(Number)
  return `${day} ${MONTHS_GENITIVE[month - 1]}`
}

// период недели: «с 7 по 13 декабря», при смене месяца «с 30 ноября по 6 декабря»
export function weekRangeLabel(weekStart: string): string {
  const [, startMonth, startDay] = weekStart.split('-').map(Number)
  const end = addDays(weekStart, 6)
  const [, endMonth, endDay] = end.split('-').map(Number)
  const tail = `${endDay} ${MONTHS_GENITIVE[endMonth - 1]}`
  return startMonth === endMonth
    ? `с ${startDay} по ${tail}`
    : `с ${startDay} ${MONTHS_GENITIVE[startMonth - 1]} по ${tail}`
}
