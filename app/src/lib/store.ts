import { useSyncExternalStore } from 'react'

export type StepMark = 'done' | 'shortened' | 'moved' | 'removed'

// шаг = название действия + дни недели (1 = пн … 7 = вс), расписание живёт отдельно от текста
export type StepRecord = {
  title: string
  days: number[]
}

export type GoalRecord = {
  id: string
  title: string
  sphere: string
  steps: StepRecord[]
  startPoint?: string
  vision?: string
}

export type MarkRecord = {
  date: string
  goalId: string
  stepIndex: number
  mark: StepMark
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

function normalize(raw: unknown): AppData {
  if (typeof raw !== 'object' || raw === null) return { ...EMPTY }
  const value = raw as Partial<AppData>
  return {
    version: 1,
    goals: Array.isArray(value.goals) ? value.goals : [],
    marks: Array.isArray(value.marks) ? value.marks : [],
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
  } catch {
    // хранилище недоступно — данные живут до перезагрузки страницы
  }
  listeners.forEach((listener) => listener())
}

function update(transform: (data: AppData) => AppData): void {
  write(transform(read()))
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useAppData(): AppData {
  return useSyncExternalStore(subscribe, read)
}

function createGoalId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `goal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function addGoal(title: string, sphere: string): void {
  update((data) => {
    if (data.goals.length >= 3) return data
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
  title: string,
  sphere: string,
  steps: StepRecord[],
  startPoint: string,
  vision?: string,
): void {
  update((data) => {
    const goals = [...data.goals]
    const record = { title, sphere, steps, startPoint, vision: vision || undefined }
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

function todayStamp(): string {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`
}

export function addMark(date: string, goalId: string, stepIndex: number, mark: StepMark): void {
  update((data) => ({ ...data, marks: [...data.marks, { date, goalId, stepIndex, mark }] }))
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
