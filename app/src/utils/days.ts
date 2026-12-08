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

// минуты шага — отдельное число, не часть названия: один источник правды.
// в старых записях без поля минуты ищем в названии; неназванное — «без времени», минуты за человека не придумываем
export function stepMinutes(step: { minutes?: number; title: string }): number {
  return step.minutes ?? minutesInTitle(step.title) ?? 0
}

// хвост «N минут» выезжает из названия в поле минут: чистим только хвост,
// середина названия («купить 20 минут тишины») принадлежит человеку
export function cleanStepTitle(title: string): string {
  return title.replace(/\s*\d+\s*(?:минуты|минут|мин)\s*$/u, '').trim() || title
}

// точный дубль: хвост названия повторяет число из поля минут — код старых версий
// записывал и хвост «N минут», и поле с тем же числом. совпало — хвост убираем
export function duplicatedMinutesTail(step: { minutes?: number; title: string }): boolean {
  if (typeof step.minutes !== 'number') return false
  const tail = /\s*(\d+)\s*(?:минуты|минут|мин)\s*$/u.exec(step.title)
  return tail !== null && Number(tail[1]) === step.minutes
}

export function daysLabel(days: number[]): string {
  if (days.length === 7) return 'каждый день'
  return days.map((day) => WEEK_DAY_LABELS[day - 1]).join(' · ')
}

// хвостовые звёздочки и пробелы — шум с клавиатуры: в названиях цели и шага им нечего делать
export function cleanEntry(text: string): string {
  return text.trim().replace(/\*+$/u, '').trimEnd()
}

// дефолт — пара дней, не тройка: три программы по три дня не влезают в неделю без наложений.
// пары идут со сдвигом пн·чт → вт·пт → ср·сб, воскресенье свободное;
// занятые дни (расписания других программ и дни из слов человека) пара обходит
export function programDefaultDays(slot: number, taken: number[][] = []): number[] {
  const sets = [
    [1, 4],
    [2, 5],
    [3, 6],
  ]
  const busy = new Set(taken.flat())
  return sets
    .map((set, index) => ({
      set,
      clash: set.filter((day) => busy.has(day)).length,
      distance: (((index - slot) % 3) + 3) % 3,
    }))
    .sort((a, b) => a.clash - b.clash || a.distance - b.distance)[0].set
}
