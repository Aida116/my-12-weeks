// дни недели шага: 1 = пн … 7 = вс. Частота не хранится — считается из дней
export const WEEK_DAY_LABELS = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс']

export function isValidDays(days: unknown): days is number[] {
  if (!Array.isArray(days) || days.length === 0 || days.length > 7) return false
  const seen = new Set<number>()
  for (const day of days) {
    if (!Number.isInteger(day) || day < 1 || day > 7 || seen.has(day)) return false
    seen.add(day)
  }
  return true
}

// название шага не несёт расписание внутри — правило паспорта «расписание — свойство, не текст»
const DAY_TITLE_RE = new RegExp(
  '(^|[^\\p{L}])(пн|вт|ср|чт|пт|сб|вс|понедельник|вторник|сред[ауе]|четверг|четвергу|пятниц[ау]|суббот[ау]|воскресенье|каждый\\s+день|ежедневно|по\\s+будням|по\\s+выходным|раз\\s+в\\s+неделю)([^\\p{L}]|$)',
  'u',
)

export function titleCarriesSchedule(title: string): boolean {
  return DAY_TITLE_RE.test(title.toLowerCase())
}

export function minutesInTitle(title: string): number | null {
  const match = title.match(/(\d+)\s*(минуты|минут|мин)/)
  return match ? Number(match[1]) : null
}

export function daysLabel(days: number[]): string {
  if (days.length === 7) return 'каждый день'
  return days.map((day) => WEEK_DAY_LABELS[day - 1]).join(' · ')
}

// хвостовые звёздочки и пробелы — шум с клавиатуры: в названиях цели и шага им нечего делать
export function cleanEntry(text: string): string {
  return text.trim().replace(/\*+$/u, '').trimEnd()
}

// дефолт трёх дней сдвигается от программы к программе: пн·ср·пт → вт·чт·сб → ср·пт·вс,
// чтобы шаги нескольких целей не складывались в один день
export function programDefaultDays(slot: number): number[] {
  const sets = [
    [1, 3, 5],
    [2, 4, 6],
    [3, 5, 7],
  ]
  return sets[((slot % 3) + 3) % 3]
}
