import type { AppData, GoalRecord, MarkRecord, StepMark } from './store'
import { addDays, daysBetween, todayISO, weekStartISO, weekdayIndex } from './dates'
import { plural } from '../utils/plural'
import { stepMinutes } from '../utils/days'

// запись целиком — «уменьшено» помнит, сколько минут вышло
export function effectiveMarkRecord(
  marks: MarkRecord[],
  date: string,
  goalId: string,
  stepIndex: number,
): MarkRecord | undefined {
  let found: MarkRecord | undefined
  for (const mark of marks) {
    if (mark.date === date && mark.goalId === goalId && mark.stepIndex === stepIndex) {
      found = mark
    }
  }
  return found
}

export function effectiveMark(
  marks: MarkRecord[],
  date: string,
  goalId: string,
  stepIndex: number,
): StepMark | undefined {
  return effectiveMarkRecord(marks, date, goalId, stepIndex)?.mark
}

export function movedCount(marks: MarkRecord[], goalId: string, stepIndex: number): number {
  return marks.filter(
    (mark) => mark.goalId === goalId && mark.stepIndex === stepIndex && mark.mark === 'moved',
  ).length
}

// шаг, перенесённый накануне, приезжает на сегодня сверх расписания — один раз, без вопросов
export function movedOvernightKeys(marks: MarkRecord[], date: string): Set<string> {
  const from = addDays(date, -1)
  const keys = new Set<string>()
  for (const mark of marks) {
    if (mark.date === from && mark.mark === 'moved') {
      keys.add(`${mark.goalId}:${mark.stepIndex}`)
    }
  }
  return keys
}

export function doneCountForDate(marks: MarkRecord[], date: string): number {
  return marks.filter(
    (mark) => mark.date === date && (mark.mark === 'done' || mark.mark === 'shortened'),
  ).length
}

export function dayHasAnyMark(marks: MarkRecord[], date: string): boolean {
  return marks.some((mark) => mark.date === date)
}

function weekDates(weekStart: string): string[] {
  return Array.from({ length: 7 }, (_, index) => addDays(weekStart, index))
}

export function weekHasMarks(marks: MarkRecord[], weekStart: string): boolean {
  const dates = new Set(marks.map((mark) => mark.date))
  return weekDates(weekStart).some((date) => dates.has(date))
}

export function lastMarkDate(data: AppData): string | null {
  let last: string | null = null
  for (const mark of data.marks) {
    if (last === null || mark.date > last) last = mark.date
  }
  return last
}

export function daysSinceLastMark(data: AppData): number | null {
  const last = lastMarkDate(data)
  if (last === null) return null
  return daysBetween(last, todayISO())
}

// перерыв без единой отметки: считаем от последнего старта — цель подтвердили,
// но ни разу не отметились; «вернулась через три недели» — тот же перерыв
export function absenceDays(data: AppData): number | null {
  const markGap = daysSinceLastMark(data)
  if (markGap !== null) return markGap
  const starts = data.goals
    .map((goal) => goal.programStart)
    .filter((start): start is string => typeof start === 'string')
  if (data.cycleStart !== null) starts.push(data.cycleStart)
  if (starts.length === 0) return null
  const latest = starts.sort()[starts.length - 1]
  return daysBetween(latest, todayISO())
}

export function weekNumber(data: AppData): number {
  // недели цикла считаются от старта первой программы: время до программ не сжигает недели
  const starts = data.goals
    .map((goal) => (goal.steps.length > 0 ? goal.programStart : undefined))
    .filter((start): start is string => typeof start === 'string')
    .sort()
  const base = starts.length > 0 ? starts[0] : data.cycleStart
  if (base === null) return 1
  const weeks = Math.floor(daysBetween(base, todayISO()) / 7) + 1
  return Math.min(Math.max(weeks, 1), 12)
}

export function cycleDay(data: AppData): number | null {
  if (data.cycleStart === null) return null
  return daysBetween(data.cycleStart, todayISO()) + 1
}

// «покидала» — только разрыв: возвращение через экран ритма либо день,
// где шаги были по плану, а отметок не появилось вовсе.
// перенос и отказ — не разрыв: приложение само обещает «без штрафов»
export function weekHadSkip(data: AppData, weekStart: string): boolean {
  const today = todayISO()
  if (data.cycleStart === null) return false
  const weekEnd = weekDates(weekStart)[6]
  if (data.returnEvents.some((event) => event.date >= weekStart && event.date <= weekEnd)) {
    return true
  }
  let firstDay = data.cycleStart
  for (const goal of data.goals) {
    if (goal.steps.length > 0 && goal.programStart && goal.programStart > firstDay) {
      firstDay = goal.programStart
    }
  }
  for (const date of weekDates(weekStart)) {
    if (date < firstDay || date >= today) continue
    const weekday = weekdayIndex(date) + 1
    const planned = data.goals.some(
      (goal) =>
        (goal.programStart ?? '') <= date && goal.steps.some((step) => step.days.includes(weekday)),
    )
    const doneThatDay = data.marks.some(
      (mark) => mark.date === date && (mark.mark === 'done' || mark.mark === 'shortened'),
    )
    if (planned && !doneThatDay) return true
  }
  return false
}

// на недельном разборе человек смотрит на тактику, а не на цель: строка = шаг + «N из M дней»
// дни до старта программы не входят ни в сделанные, ни в обещанные
export function weekResultsRows(
  data: AppData,
  weekStart: string,
): { goal: string; steps: string }[] {
  const dates = new Set(weekDates(weekStart))
  return data.goals.flatMap((goal) =>
    goal.steps.flatMap((step, stepIndex) => {
      const from = goal.programStart ?? ''
      const done = data.marks.filter(
        (mark) =>
          mark.goalId === goal.id &&
          mark.stepIndex === stepIndex &&
          (mark.mark === 'done' || mark.mark === 'shortened') &&
          dates.has(mark.date) &&
          mark.date >= from,
      ).length
      if (done === 0) return []
      return [
        {
          goal: step.title,
          steps: `${done} из ${step.days.length} ${plural(step.days.length, ['дня', 'дней', 'дней'])}`,
        },
      ]
    }),
  )
}

export function weekProgressRows(
  data: AppData,
  weekStart: string,
): { action: string; done: number; total: number }[] {
  const dates = new Set(weekDates(weekStart))
  return data.goals.flatMap((goal) =>
    goal.steps.flatMap((step, stepIndex) => {
      const from = goal.programStart ?? ''
      const done = data.marks.filter(
        (mark) =>
          mark.goalId === goal.id &&
          mark.stepIndex === stepIndex &&
          (mark.mark === 'done' || mark.mark === 'shortened') &&
          dates.has(mark.date) &&
          mark.date >= from,
      ).length
      if (done === 0) return []
      return [{ action: step.title, done, total: step.days.length }]
    }),
  )
}

// сумма минут сделанного за неделю: минуты шага × сколько раз он был сделан
export function weekMinutesTotal(data: AppData, weekStart: string): number {
  const dates = new Set(weekDates(weekStart))
  return data.goals.reduce(
    (sum, goal) =>
      sum +
      goal.steps.reduce((goalSum, step, stepIndex) => {
        const from = goal.programStart ?? ''
        const done = data.marks.filter(
          (mark) =>
            mark.goalId === goal.id &&
            mark.stepIndex === stepIndex &&
            (mark.mark === 'done' || mark.mark === 'shortened') &&
            dates.has(mark.date) &&
            mark.date >= from,
        ).length
        return goalSum + done * stepMinutes(step)
      }, 0),
    0,
  )
}

export function goalDoneDays(data: AppData, goalId: string): number {
  const from = data.goals.find((goal) => goal.id === goalId)?.programStart ?? ''
  return new Set(
    data.marks
      .filter(
        (mark) =>
          mark.goalId === goalId &&
          mark.date >= from &&
          (mark.mark === 'done' || mark.mark === 'shortened'),
      )
      .map((mark) => mark.date),
  ).size
}

// возвращение: разрыв между соседними днями с отметками
export function returnsCount(data: AppData): number {
  const dates = [...new Set(data.marks.map((mark) => mark.date))].sort()
  let returns = data.returnEvents.length
  for (let index = 1; index < dates.length; index += 1) {
    if (daysBetween(dates[index - 1], dates[index]) >= 2) returns += 1
  }
  return returns
}

export function goalsWithProgram(goals: GoalRecord[]): GoalRecord[] {
  return goals.filter((goal) => goal.steps.length > 0)
}

export function currentWeekStart(): string {
  return weekStartISO(todayISO())
}
