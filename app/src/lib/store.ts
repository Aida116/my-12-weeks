import { useSyncExternalStore } from 'react'
import {
  cleanEntry,
  cleanStepTitle,
  duplicatedMinutesTail,
  minutesInTitle,
  stepMinutes,
} from '../utils/days'

export type StepMark = 'done' | 'shortened' | 'moved' | 'removed'

// шаг = название действия + дни недели (1 = пн … 7 = вс) + минуты отдельным числом:
// у минут один источник, название без чисел
export type StepRecord = {
  title: string
  days: number[]
  minutes: number
}

export type GoalRecord = {
  id: string
  title: string
  sphere: string
  steps: StepRecord[]
  startPoint?: string
  vision?: string
  // программа считается с этого дня: дни до неё не «пропущено» и не «выполнено»
  programStart?: string
}

export type MarkRecord = {
  date: string
  goalId: string
  stepIndex: number
  mark: StepMark
  // «уменьшено» хранит, сколько минут вышло на самом деле
  shortMinutes?: number
}

export type ReviewEntryRecord = {
  questionId: string
  questionText: string
  answer: string | null
  status: 'answered' | 'skipped'
  date: string
  reply?: string
}

export type ReviewRecord = {
  weekStart: string
  mode: 'full' | 'quick' | null
  entries: ReviewEntryRecord[]
  notes: string[]
  done: boolean
}

export type ReturnEventRecord = {
  date: string
  reason: string | null
  depth: 'short' | 'long'
}

// прошлый цикл целиком: цели, отметки, встречи и итог — видны в «Скачать данные»
export type CycleArchive = {
  archivedAt: string
  cycleStart: string | null
  goals: GoalRecord[]
  marks: MarkRecord[]
  reviews: ReviewRecord[]
  returnEvents: ReturnEventRecord[]
  summaryText: string
}

export type AppData = {
  version: 1
  goals: GoalRecord[]
  marks: MarkRecord[]
  reviews: ReviewRecord[]
  returnEvents: ReturnEventRecord[]
  summaryText: string
  paused: boolean
  cycleStart: string | null
  archives: CycleArchive[]
}

const STORAGE_KEY = 'my12weeks-data-v2'

const EMPTY: AppData = {
  version: 1,
  goals: [],
  marks: [],
  reviews: [],
  returnEvents: [],
  summaryText: '',
  paused: false,
  cycleStart: null,
  archives: [],
}

let cache: AppData | null = null

const listeners = new Set<() => void>()

// отказ хранилища не молчит: флаг кормит предупреждение поверх всех экранов
let storageOk = true
const storageListeners = new Set<() => void>()

// шаги-каркас из старых сборок: процессные строки без тем при первом чтении
// уходят из данных вместе со своими отметками — индексы шагов пересобираются
const FRAMEWORK_STEP_PREFIXES = [
  'Выбери один маленький шаг',
  'Вечером отметь',
  'Посмотрим на неделю без оценок',
]

function isFrameworkStep(title: string): boolean {
  const trimmed = (title ?? '').trim()
  return FRAMEWORK_STEP_PREFIXES.some((prefix) => trimmed.startsWith(prefix))
}

function normalize(raw: unknown): AppData {
  if (typeof raw !== 'object' || raw === null) return { ...EMPTY }
  const value = raw as Partial<AppData>
  const rawMarks = Array.isArray(value.marks) ? value.marks : []
  const indexMaps = new Map<string, Map<number, number>>()
  const goals = Array.isArray(value.goals)
    ? value.goals.map((goal) => {
        if (!goal || !Array.isArray(goal.steps)) return goal
        const withMinutes = goal.steps.map((step) => {
          if (!step) return step
          if (typeof step.minutes === 'number') {
            // поле уже есть: название не трогаем, кроме точного дубля числа в хвосте
            return duplicatedMinutesTail(step)
              ? { ...step, title: cleanStepTitle(step.title) }
              : step
          }
          // неназванное — «без времени»: число, которого человек не говорил, не записывается
          return {
            ...step,
            title: cleanStepTitle(step.title),
            minutes: minutesInTitle(step.title) ?? 0,
          }
        })
        const finish = (steps: typeof withMinutes) => {
          if (goal.programStart || steps.length === 0) {
            return { ...goal, steps }
          }
          const firstMark = rawMarks
            .filter((mark) => mark && mark.goalId === goal.id)
            .map((mark) => mark.date)
            .sort()[0]
          return { ...goal, steps, programStart: firstMark ?? todayStamp() }
        }
        const kept = withMinutes.filter((step) => step && !isFrameworkStep(step.title))
        if (kept.length === withMinutes.length) return finish(withMinutes)
        const map = new Map<number, number>()
        let cursor = 0
        withMinutes.forEach((step, index) => {
          if (step && !isFrameworkStep(step.title)) {
            map.set(index, cursor)
            cursor += 1
          }
        })
        if (goal.id) indexMaps.set(goal.id, map)
        return finish(kept)
      })
    : []
  const marks = rawMarks.flatMap((mark) => {
    const map = mark ? indexMaps.get(mark.goalId) : undefined
    if (!map) return [mark]
    const mapped = map.get(mark.stepIndex)
    return mapped === undefined ? [] : [{ ...mark, stepIndex: mapped }]
  })
  return {
    version: 1,
    goals,
    marks,
    reviews: Array.isArray(value.reviews) ? value.reviews : [],
    returnEvents: Array.isArray(value.returnEvents) ? value.returnEvents : [],
    summaryText: typeof value.summaryText === 'string' ? value.summaryText : '',
    paused: value.paused === true,
    cycleStart: typeof value.cycleStart === 'string' ? value.cycleStart : null,
    archives: Array.isArray(value.archives) ? value.archives : [],
  }
}

function read(): AppData {
  if (cache !== null) return cache
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    cache = raw ? normalize(JSON.parse(raw)) : { ...EMPTY }
  } catch {
    cache = { ...EMPTY }
  }
  return cache
}

function write(next: AppData): void {
  cache = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    storageOk = true
  } catch {
    // хранилище недоступно — данные живут до перезагрузки страницы
    storageOk = false
  }
  listeners.forEach((listener) => listener())
  storageListeners.forEach((listener) => listener())
}

function update(transform: (data: AppData) => AppData): void {
  write(transform(read()))
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function subscribeStorage(listener: () => void): () => void {
  storageListeners.add(listener)
  return () => storageListeners.delete(listener)
}

// предупреждение висит, пока сохранение не удалось, и уходит после первой удачной записи
export function useStorageWarning(): boolean {
  return useSyncExternalStore(subscribeStorage, () => !storageOk)
}

export function useAppData(): AppData {
  return useSyncExternalStore(subscribe, read)
}

function createGoalId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `goal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function addGoal(rawTitle: string, sphere: string): void {
  const title = cleanEntry(rawTitle)
  update((data) => {
    if (data.goals.length >= 3 || !title) return data
    return { ...data, goals: [...data.goals, { id: createGoalId(), title, sphere, steps: [] }] }
  })
}

export function updateGoal(id: string, patch: Partial<Omit<GoalRecord, 'id'>>): void {
  update((data) => ({
    ...data,
    goals: data.goals.map((goal) => (goal.id === id ? { ...goal, ...patch } : goal)),
  }))
}

export function removeGoal(id: string): void {
  update((data) => ({
    ...data,
    goals: data.goals.filter((goal) => goal.id !== id),
    marks: data.marks.filter((mark) => mark.goalId !== id),
  }))
}

// Знакомство подтвердило цель: слова пользователя становятся целью, программа — её шагами
export function confirmProgram(
  goalId: string | null,
  rawTitle: string,
  sphere: string,
  steps: StepRecord[],
  startPoint: string,
  vision?: string,
): void {
  const title = cleanEntry(rawTitle)
  update((data) => {
    const goals = [...data.goals]
    const existing =
      goalId !== null ? goals.find((goal) => goal.id === goalId) : undefined
    const record = {
      title,
      sphere,
      steps,
      startPoint,
      vision: vision || undefined,
      programStart: existing?.programStart ?? todayStamp(),
    }
    if (goalId !== null) {
      const index = goals.findIndex((goal) => goal.id === goalId)
      if (index === -1) goals.push({ id: goalId, ...record })
      else goals[index] = { ...goals[index], ...record }
    } else {
      if (goals.length >= 3) return data
      goals.push({ id: createGoalId(), ...record })
    }
    return { ...data, goals, cycleStart: data.cycleStart ?? todayStamp() }
  })
}

// правка подтверждённой программы: шаги в карточке идут в исходном порядке,
// убранные выкидываются — отметки переезжают за своими шагами по новым индексам
export function saveProgramEdit(
  goalId: string,
  viewSteps: { title: string; days: number[]; removed?: boolean }[],
  goalTitle?: string,
): void {
  update((data) => {
    const goal = data.goals.find((item) => item.id === goalId)
    if (!goal) return data
    const oldCount = goal.steps.length
    const kept = viewSteps
      .filter((step) => !step.removed && step.title.trim())
      // хвост «N минут» не пишем в название: минуты уже своим полем
      .map((step) => ({
        title: cleanStepTitle(cleanEntry(step.title)),
        days: step.days,
        minutes: stepMinutes(step),
      }))
    const newIndexOf = new Map<number, number>()
    let cursor = 0
    viewSteps.forEach((step, index) => {
      if (step.removed || !step.title.trim()) return
      if (index < oldCount) newIndexOf.set(index, cursor)
      cursor += 1
    })
    const marks = data.marks.flatMap((mark) => {
      if (mark.goalId !== goalId) return [mark]
      const mapped = newIndexOf.get(mark.stepIndex)
      if (mapped === undefined) return []
      return [{ ...mark, stepIndex: mapped }]
    })
    const title = goalTitle?.trim()
    return {
      ...data,
      marks,
      goals: data.goals.map((item) =>
        item.id === goalId ? { ...item, steps: kept, title: title || item.title } : item,
      ),
    }
  })
}

// правка шагов из «Что помнит приложение»: строки текста не хранят номера шагов,
// поэтому строка узнаёт свой шаг по названию; переименование при том же числе строк —
// по месту. отметки уезжают за своими шагами, шаги без пары отметки теряют
export function saveAdminEdit(
  goalId: string,
  rawTitle: string,
  sphere: string,
  lines: string[],
  defaultDays: number[],
): void {
  update((data) => {
    const goal = data.goals.find((item) => item.id === goalId)
    if (!goal) return data
    const old = goal.steps
    const cleaned = lines
      .map((line) => cleanStepTitle(cleanEntry(line)))
      .filter((line) => line.length > 0)
    const used = new Set<number>()
    const matchOf: (number | null)[] = cleaned.map((title) => {
      for (let index = 0; index < old.length; index += 1) {
        if (!used.has(index) && old[index].title === title) {
          used.add(index)
          return index
        }
      }
      return null
    })
    if (cleaned.length === old.length) {
      matchOf.forEach((match, index) => {
        if (match === null && !used.has(index)) {
          used.add(index)
          matchOf[index] = index
        }
      })
    }
    const steps = cleaned.map((title, index) => {
      const match = matchOf[index]
      return match === null
        ? { title, days: defaultDays, minutes: 0 }
        : { title, days: old[match].days, minutes: old[match].minutes ?? 0 }
    })
    const newIndexOf = new Map<number, number>()
    matchOf.forEach((match, index) => {
      if (match !== null) newIndexOf.set(match, index)
    })
    const marks = data.marks.flatMap((mark) => {
      if (mark.goalId !== goalId) return [mark]
      const mapped = newIndexOf.get(mark.stepIndex)
      return mapped === undefined ? [] : [{ ...mark, stepIndex: mapped }]
    })
    const title = cleanEntry(rawTitle)
    return {
      ...data,
      marks,
      goals: data.goals.map((item) =>
        item.id === goalId ? { ...item, title: title || item.title, sphere, steps } : item,
      ),
    }
  })
}

function todayStamp(): string {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`
}

export function addMark(
  date: string,
  goalId: string,
  stepIndex: number,
  mark: StepMark,
  shortMinutes?: number,
): void {
  update((data) => ({
    ...data,
    marks: [
      ...data.marks,
      shortMinutes !== undefined ? { date, goalId, stepIndex, mark, shortMinutes } : { date, goalId, stepIndex, mark },
    ],
  }))
}

export function removeMark(date: string, goalId: string, stepIndex: number): void {
  update((data) => ({
    ...data,
    marks: data.marks.filter(
      (item) => !(item.date === date && item.goalId === goalId && item.stepIndex === stepIndex),
    ),
  }))
}

export function saveReview(record: ReviewRecord): void {
  update((data) => {
    const others = data.reviews.filter((review) => review.weekStart !== record.weekStart)
    return { ...data, reviews: [...others, record] }
  })
}

export function saveSummaryText(text: string): void {
  update((data) => ({ ...data, summaryText: text }))
}

export function setPaused(paused: boolean): void {
  update((data) => ({ ...data, paused }))
}

// новый цикл: прошлый целиком уходит в архив — сделанное не исчезает
export function startNewCycle(): void {
  update((data) => ({
    ...data,
    archives: [
      ...data.archives,
      {
        archivedAt: todayStamp(),
        cycleStart: data.cycleStart,
        goals: data.goals,
        marks: data.marks,
        reviews: data.reviews,
        returnEvents: data.returnEvents,
        summaryText: data.summaryText,
      },
    ],
    goals: [],
    marks: [],
    reviews: [],
    returnEvents: [],
    summaryText: '',
    paused: false,
    cycleStart: null,
  }))
}

export function recordReturn(depth: 'short' | 'long', reason: string | null): void {
  update((data) => ({
    ...data,
    returnEvents: [...data.returnEvents, { date: todayStamp(), reason, depth }],
  }))
}

export function resetAll(): void {
  write({ ...EMPTY })
}

export function exportData(): string {
  return JSON.stringify(read(), null, 2)
}
