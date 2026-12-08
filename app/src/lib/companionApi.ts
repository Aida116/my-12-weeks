import { isValidDays, titleCarriesSchedule } from '../utils/days'

const ENDPOINT = 'http://127.0.0.1:5198/companion/goal'
const STEP_ENDPOINT = 'http://127.0.0.1:5198/companion/step'
const GOAL_TIMEOUT_MS = 5000
// на цель-запрет уходит второй вызов модели — ждём вдвое дольше
const NEGATED_TIMEOUT_MS = 9000
const STEP_TIMEOUT_MS = 4000
// живой ИИ только в dev-версии: в собранной сборке адреса 127.0.0.1 нет, запрос молча уходит в заготовки
export const LIVE_AI = import.meta.env.DEV

// признак запрета во входе: такой путь дольше, обычный не должен ждать 9 секунд
const NEGATION_HINT_RE =
  /^\s*(перестать|перестань|перестану|бросить|бросаю|брось|избавиться|избавлюсь|хватит|прекратить|прекращу|прекрати)\b|^\s*не\s+\S/i

// подсказка «что будешь делать вместо?» — только когда сама цель через отсутствие;
// абстракция («улучшить») и дефицит («мало времени») сюда не попадают
export function goalWantsInstead(goal: string): boolean {
  return NEGATION_HINT_RE.test(goal.trim())
}

export type GoalStep = {
  title: string
  days: number[]
  // дни назвал человек словами или их поставил код: клиент сдвигает только кодовые
  daysSource?: 'words' | 'default'
}

export type GoalDraft = {
  kind: 'goal'
  goal: string
  steps: GoalStep[]
  guessed?: boolean
  negated?: boolean
  daysSource?: 'words' | 'default'
}

export type CareMessage = {
  kind: 'message'
  message: string
}

export type CompanionDraft = GoalDraft | CareMessage

export async function requestGoalDraft(answers: string[], sphere = ''): Promise<CompanionDraft | null> {
  if (!LIVE_AI) return null
  // позиции фиксированы (тема, как сейчас, как хочется, что станет возможным): пропуски уходят пустыми
  const filled = answers.map((answer) => answer.trim())
  if (!filled.some((answer) => answer.length > 0)) return null
  const negated = filled.some((answer) => NEGATION_HINT_RE.test(answer))
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), negated ? NEGATED_TIMEOUT_MS : GOAL_TIMEOUT_MS)
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers: filled, sphere }),
      signal: controller.signal,
    })
    if (!response.ok) return null
    const data: unknown = await response.json()
    if (!isCompanionDraft(data)) return null
    return data
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}

function isGoalStep(step: unknown): step is GoalStep {
  if (typeof step !== 'object' || step === null) return false
  const record = step as Record<string, unknown>
  const title = record.title
  if (typeof title !== 'string' || title.trim().length === 0 || title.length > 160) return false
  if (titleCarriesSchedule(title)) return false
  return isValidDays(record.days)
}

function isCompanionDraft(value: unknown): value is CompanionDraft {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  if (record.kind === 'goal') {
    const goal = record.goal
    const steps = record.steps
    if (typeof goal !== 'string' || goal.trim().length === 0 || goal.length > 80) return false
    if (!Array.isArray(steps) || steps.length > 3) return false
    // negated: шагов может не быть — человек назовёт свой первый шаг сам
    if (steps.length < 1 && record.negated !== true) return false
    if (record.guessed !== undefined && typeof record.guessed !== 'boolean') return false
    if (record.negated !== undefined && typeof record.negated !== 'boolean') return false
    if (record.daysSource !== undefined && record.daysSource !== 'words' && record.daysSource !== 'default')
      return false
    return steps.every(isGoalStep)
  }
  if (record.kind === 'message') {
    const message = record.message
    return typeof message === 'string' && message.trim().length > 0 && message.length <= 300
  }
  return false
}

export function cleanMessage(message: string): string {
  return message.replace(/[.\s]+$/, '')
}

export async function requestStepHint(
  goal: string,
  sphere: string,
  steps: GoalStep[],
): Promise<GoalStep | null> {
  if (!LIVE_AI) return null
  const cleanGoal = goal.trim()
  if (!cleanGoal) return null
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), STEP_TIMEOUT_MS)
  try {
    const response = await fetch(STEP_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        goal: cleanGoal,
        sphere,
        steps: steps
          .filter((step) => step.title.trim())
          .map((step) => ({ title: step.title.trim(), days: step.days })),
      }),
      signal: controller.signal,
    })
    if (!response.ok) return null
    const data: unknown = await response.json()
    if (typeof data !== 'object' || data === null) return null
    const record = data as Record<string, unknown>
    if (record.kind !== 'step') return null
    if (!isGoalStep(record)) return null
    const source =
      record.daysSource === 'words' || record.daysSource === 'default' ? record.daysSource : undefined
    return {
      title: record.title.trim().replace(/[.\s]+$/, ''),
      days: record.days,
      daysSource: source,
    }
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}
