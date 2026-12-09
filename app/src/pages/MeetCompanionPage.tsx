import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import pageStyles from './Page.module.css'
import styles from './MeetCompanionPage.module.css'
import ScreenHeader from '../components/ScreenHeader/ScreenHeader'
import CompanionDialog from '../components/CompanionDialog/CompanionDialog'
import QuestionFlow from '../components/QuestionFlow/QuestionFlow'
import ProgramFit, { type ProgramStep } from '../components/ProgramFit/ProgramFit'
import FrameSummary from '../components/FrameSummary/FrameSummary'
import Notice from '../components/Notice/Notice'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import {
  cleanMessage,
  goalWantsInstead,
  LIVE_AI,
  requestGoalDraft,
  requestStepHint,
  type CompanionDraft,
  type GoalStep,
} from '../lib/companionApi'
import { readChipTheme } from '../lib/chipTheme'
import { DOUBT_CHIPS, TOPIC_REFINEMENTS } from '../lib/doubtChips'
import { confirmProgram, useAppData, type StepRecord } from '../lib/store'
import { cleanEntry, cleanStepTitle, minutesInTitle, programDefaultDays, stepMinutes } from '../utils/days'
import { findSimilarGoal } from '../utils/similar'

// рамка одна для всех тем: вопросы не называют тему, тема звучит только в цитате
// цитировать можно только слова, набранные руками, — ярлык с плашки не цитируется
const QUESTION_NOW = 'Что сейчас мешает?'
const QUESTION_WISH = 'Как это выглядит через 12 недель?'
const QUESTION_POSSIBLE = 'Зачем тебе это?'
// плейсхолдер показывает форму ответа, а не повторяет приветствие
type ExampleSet = { now: string; wish: string; why: string }

// примеры-подсказки подстраиваются под тему: деньги не должны соседствовать со шкафом
const EXAMPLE_SETS: { keys: string[]; examples: ExampleSet }[] = [
  {
    keys: ['деньг', 'накоп', 'долг', 'кредит', 'зарплат', 'доход', 'бюджет', 'копи', 'финанс', 'подушк'],
    examples: {
      now: 'Например: деньги утекают непонятно куда',
      wish: 'Например: 30 000 на счёте',
      why: 'Например: спокойнее планировать месяц',
    },
  },
  {
    keys: ['похуд', 'худе', 'сброс', 'веса', 'весу', 'спорт', 'здоров', 'заряд', 'высп', 'сон', 'энерг', 'трениров', 'лестниц'],
    examples: {
      now: 'Например: сил не остаётся к вечеру',
      wish: 'Например: легко поднимаюсь по лестнице',
      why: 'Например: сил хватает на день с детьми',
    },
  },
  {
    keys: ['убрат', 'шкаф', 'порядок', 'квартир', 'гардероб', 'вещ', 'чист', 'дом'],
    examples: {
      now: 'Например: вещи валяются без своего места',
      wish: 'Например: каждая вещь лежит на своём месте',
      why: 'Например: утром собираюсь без поиска и нервов',
    },
  },
  {
    keys: ['язык', 'англи', 'итальян', 'курс', 'экзамен', 'учить', 'учусь'],
    examples: {
      now: 'Например: уроки откладываются, и вечер кончается',
      wish: 'Например: свободно говорю на бытовые темы',
      why: 'Например: уверенно чувствую себя в поездке',
    },
  },
]

const DEFAULT_EXAMPLES: ExampleSet = {
  now: 'Например: сил не остаётся к вечеру',
  wish: 'Например: делаю это без напоминаний',
  why: 'Например: чтобы вечера стали спокойнее',
}

function examplesFor(topicTitle: string): ExampleSet {
  const lower = topicTitle.trim().toLowerCase()
  const hit = EXAMPLE_SETS.find((entry) => entry.keys.some((key) => lower.includes(key)))
  return hit ? hit.examples : DEFAULT_EXAMPLES
}
const PICK_OWN_PLACEHOLDER = 'Например: выучить итальянский'
const REFINE_PLACEHOLDER = 'Например: вставать до семи'

// заготовку шагов убрали (решение Аиды 08.12: шаги называет человек, каркас не подставляем)
const OWN_STEP_PLACEHOLDER = 'Например: интервальное питание'

const PICK_LINE = 'Начнём с одной из тем — выбери'
const PICK_OWN_DOOR = 'или напиши своими словами'
const OPEN_QUESTION = 'Назови одним действием, что хочешь делать — соберу каркас'
const OPEN_PLACEHOLDER = 'Например: интервальное питание'
// переспрос один раз: без «зачем» программа собирается, но строка остаётся пустой
const POSSIBLE_AGAIN = 'Даже примерно — зачем тебе это?'
const WISH_AGAIN = 'Даже примерно — как это выглядит через 12 недель?'
const NOW_AGAIN = 'Даже примерно — что мешает?'
const SAY_OTHER = 'Скажи по-другому — своими словами'
const WAITING_LINE = 'Секунду, смотрю на твои слова'

const GOAL_HINTS = ['хочу', 'буду', 'начать', 'больше', 'меньше', 'научиться', 'стать']

// заглушка — не ответ на вопрос рамки: эхо вопроса, эхо цели или короткое «не знаю»
const STUB_HINTS = [
  'не знаю',
  'незнаю',
  'хз',
  'без понятия',
  'нет идей',
  'не придумал',
  'не придумала',
  'ну конечно',
  'как обычно',
  'как всегда',
  'все хорошо',
  'всё хорошо',
  'все нормально',
  'всё нормально',
  'все ок',
  'всё ок',
  'все норм',
  'всё норм',
  'хочется чтобы',
  'хочу чтобы',
  'как хочется',
  'чтобы было',
  'затрудняюсь',
  'не сейчас',
  'не время',
]
const STUB_NON_ANSWERS = new Set(['да', 'нет', 'ок', 'хорошо', 'ладно', 'угу', 'ага', 'хм', 'хмм', 'неа', 'норм', 'пожалуй'])

function isStubAnswer(text: string, topicTitle: string): boolean {
  const lower = text.trim().toLowerCase()
  if (!lower) return false
  if (STUB_HINTS.some((hint) => lower.includes(hint))) return true
  const bare = lower.replace(/[^а-яёa-z-]/g, '').trim()
  if (STUB_NON_ANSWERS.has(bare)) return true
  // эхо цели: каждое слово ответа уже есть в названии цели — «накопить» на «зачем»
  const words = lower.split(/\s+/).filter((word) => word.replace(/[^а-яёa-z-]/g, '').length >= 3)
  if (words.length === 0) return false
  const topicWords = topicTitle.trim().toLowerCase().split(/\s+/)
  return words.every((word) => topicWords.includes(word))
}

const CARE_PATTERNS = [
  'не хочу жить',
  'не хочется жить',
  'не хочу так жить',
  'умереть',
  'убить себя',
  'покончить',
  'себе навред',
  'самоповрежд',
]

const CARE_FALLBACK =
  'Такое не разбирают по шагам, и программа сейчас не нужна. Важнее живая помощь — близкий человек, врач или служба психологической помощи. Когда станет легче, приложение будет здесь'

type Scene =
  | 'pick'
  | 'refine'
  | 'ask1'
  | 'ask2'
  | 'ask3'
  | 'waiting'
  | 'goal'
  | 'confirmed'
  | 'message'
  | 'other'
  | 'openAsk'

type Topic = { kind: 'words' | 'chosen' | 'chip'; title: string; sphere: string; goalId: string | null }

type DemoMeet = {
  entry?: string
  sphere?: string
  topicNone?: boolean
  chip?: string
  a1?: string
  a2?: string
  a3?: string
  confirm?: boolean
  goal?: string
  steps?: GoalStep[]
  // сцена «Похоже на правду?» без вызова модели — служебный вход для снимков
  direct?: boolean
}

// служебная подкладка для снимков: работать только в dev-версии
function readDemoMeet(): DemoMeet | null {
  if (!import.meta.env.DEV) return null
  try {
    const raw = localStorage.getItem('my12weeks-demo-meet')
    return raw ? (JSON.parse(raw) as DemoMeet) : null
  } catch {
    return null
  }
}

function shortLine(text: string, limit: number): string {
  const trimmed = text.trim()
  return trimmed.length <= limit ? trimmed : trimmed.slice(0, limit - 1) + '…'
}

// эхо-реакция без модели: первая фраза ответа человека в цитате
function echoOf(text: string): string {
  const trimmed = text.trim()
  const cut = trimmed.split(/[,.;:!?]/)[0].trim()
  return shortLine(cut || trimmed, 40)
}

function countWord(total: number): string {
  if (total === 2) return 'две'
  if (total === 3) return 'три'
  return String(total)
}

function minutesLabel(total: number): string {
  const mod10 = total % 10
  const mod100 = total % 100
  if (mod10 === 1 && mod100 !== 11) return `${total} минуту`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${total} минуты`
  return `${total} минут`
}

function timesLabel(total: number): string {
  const mod10 = total % 10
  const mod100 = total % 100
  if (mod10 === 1 && mod100 !== 11) return `${total} раз`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${total} раза`
  return `${total} раз`
}

type FallbackKind = 'open' | 'goalish'

function fallbackKind(text: string): FallbackKind {
  const lower = text.toLowerCase()
  if (GOAL_HINTS.some((hint) => lower.includes(hint))) return 'goalish'
  return 'open'
}

// кнопка выбора: текст слева, стрелка справа — не поле ввода
function OptionButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className={styles.option} onClick={onClick}>
      {label}
      <svg
        className={styles.optionArrow}
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 6l6 6-6 6" />
      </svg>
    </button>
  )
}

// вопрос — пузырь Компаньона, ответ — отдельный пузырь человека
function Exchange({ question, answer }: { question: string; answer: string }) {
  return (
    <>
      <CompanionDialog>{question}</CompanionDialog>
      <p className={styles.personLine}>{answer ? answer : 'Не сейчас'}</p>
    </>
  )
}

export default function MeetCompanionPage() {
  const navigate = useNavigate()
  const data = useAppData()
  const callsLeft = useRef(2)
  const demo = useRef(readDemoMeet()).current
  const initialTopic = (): Topic | null => {
    if (demo?.topicNone) return null
    if (demo?.chip) {
      return { kind: 'chip', title: demo.chip, sphere: demo.sphere ?? '', goalId: null }
    }
    if (demo?.entry) {
      return { kind: 'words', title: demo.entry, sphere: demo.sphere ?? '', goalId: null }
    }
    const goals = data.goals
    // интервью продолжается только для цели без шагов: живую программу не перезаписываем молча
    if (goals.length === 1 && goals[0].steps.length === 0) {
      return { kind: 'words', title: goals[0].title, sphere: goals[0].sphere, goalId: goals[0].id }
    }
    if (goals.length > 1) return null
    const chip = readChipTheme()
    if (chip) return { kind: 'chip', title: chip.title, sphere: chip.sphere, goalId: null }
    return null
  }
  const [topic, setTopic] = useState<Topic | null>(initialTopic)
  // примеры-подсказки идут за темой цели: деньги — деньги, шкаф — шкаф
  const examples = examplesFor(topic?.title ?? '')
  const [answer1, setAnswer1] = useState(() => demo?.a1 ?? '')
  const [answer2, setAnswer2] = useState(() => demo?.a2 ?? '')
  const [answer3, setAnswer3] = useState(() => demo?.a3 ?? '')
  const [draft, setDraft] = useState<CompanionDraft | null>(() =>
    demo?.goal && (demo?.confirm || demo?.direct)
      ? { kind: 'goal', goal: demo.goal, steps: demo.steps ?? [] }
      : null,
  )
  const [programSteps, setProgramSteps] = useState<ProgramStep[] | null>(() =>
    demo?.goal && (demo?.confirm || demo?.direct)
      ? (demo.steps ?? []).map((step) => ({ ...step, removed: false }))
      : null,
  )
  const [scene, setScene] = useState<Scene>(() => {
    if (demo?.goal && demo?.direct) return 'goal'
    if (demo?.confirm && demo.goal) return 'confirmed'
    if (demo?.a1 && demo?.a2 && demo?.a3) return 'waiting'
    if (data.goals.length > 1 || topic === null) return 'pick'
    return 'ask1'
  })
  const [fallbackUsed, setFallbackUsed] = useState(false)
  // «Зачем тебе это?» переспрашивается один раз, потом идём с пустым «зачем»
  const [ask3Again, setAsk3Again] = useState(false)
  // «Как это выглядит через 12 недель?» — тот же переспрос для заглушек
  const [ask2Again, setAsk2Again] = useState(false)
  // «Что сейчас мешает?» — переспрос, чтобы «не сейчас» не проскакивало молча
  const [ask1Again, setAsk1Again] = useState(false)
  const [other, setOther] = useState('')
  const [pickOwn, setPickOwn] = useState(false)
  const [refineOwn, setRefineOwn] = useState(false)
  const [refineText, setRefineText] = useState('')
  const [fromTopic, setFromTopic] = useState(false)
  const [collecting, setCollecting] = useState(false)
  const [advice, setAdvice] = useState<GoalStep | null>(null)
  const [adviceBusy, setAdviceBusy] = useState(false)
  const adviceLeftRef = useRef(3)

  // слот программы и занятые дни: новая пара дней обходит расписания других целей
  // и дни из слов человека — шаги не должны складываться в один день
  const programSlot = data.goals.filter((goal) => goal.steps.length > 0).length
  const takenDays = data.goals.flatMap((goal) => goal.steps.map((step) => step.days))

  const activeSteps = (): GoalStep[] => {
    if (!draft || draft.kind !== 'goal') return []
    const current = programSteps ?? draft.steps.map((step) => ({ ...step, removed: false }))
    return current.filter((step) => !step.removed).map((step) => ({ title: step.title, days: step.days }))
  }

  const advise = () => {
    if (!draft || draft.kind !== 'goal' || adviceLeftRef.current <= 0 || adviceBusy) return
    adviceLeftRef.current -= 1
    setAdviceBusy(true)
    requestStepHint(draft.goal, topic?.sphere ?? '', activeSteps()).then((hint) => {
      setAdviceBusy(false)
      setAdvice(hint)
    })
  }

  const acceptAdvice = () => {
    if (!advice || !draft || draft.kind !== 'goal') return
    const current = programSteps ?? draft.steps.map((step) => ({ ...step, removed: false }))
    // дни от кода сдвигаем под слот этой программы, названные человеком не трогаем
    const days = advice.daysSource === 'default' ? programDefaultDays(programSlot, takenDays) : advice.days
    setProgramSteps([...current, { title: advice.title, days, removed: false }])
    setAdvice(null)
  }

  const applyFallbackDraft = (text: string) => {
    const kind = fallbackKind(text)
    if (kind === 'goalish') {
      // цель — тема человека (слова с Целей или выбор из плашек), не последний ответ:
      // ответ рамки в названии цели — порча данных («похудеть» → «Буду счастлива»)
      setDraft({ kind: 'goal', goal: shortLine(topic?.title ?? text, 80), steps: [] })
      setProgramSteps([])
      setFallbackUsed(true)
      setScene('goal')
      return
    }
    setScene('openAsk')
  }

  const runRequest = (now: string, wish: string, possible: string, extra = '') => {
    if (!topic) return
    // позиции фиксированы: тема, как сейчас, как через 12 недель, зачем — пропуски пустыми
    const full = [topic.title, now, wish, possible, extra]
    const words = full.filter((word) => word.trim())
    if (words.length === 0) return
    // ответы рамки («что мешает», «12 недель», «зачем») шагом не становятся:
    // без модели решение принимает тема, шаг спросим отдельно
    if (callsLeft.current <= 0 || !LIVE_AI) {
      applyFallbackDraft(topic.title)
      return
    }
    callsLeft.current -= 1
    setScene('waiting')
    setCollecting(true)
    requestGoalDraft(full, topic.sphere).then((result) => {
      setCollecting(false)
      if (result === null) {
        applyFallbackDraft(topic.title)
        return
      }
      // название цели — только тема человека: склейка ответов моделью в название не проходит
      if (result.kind === 'goal') result.goal = shortLine(topic.title, 80)
      setDraft(result)
      if (result.kind === 'goal') {
        // шаги из общих приёмов не показываем: пусть человек назовёт свой первый шаг
        // кодовые дни сдвигаем под слот программы, названные словами оставляем
        const shiftDays = result.daysSource === 'default'
        setProgramSteps(
          result.guessed === true || result.negated === true
            ? []
            : result.steps.map((step) => ({
                ...step,
                days: shiftDays ? programDefaultDays(programSlot, takenDays) : step.days,
                removed: false,
              })),
        )
      } else {
        setProgramSteps(null)
      }
      setScene(result.kind === 'goal' ? 'goal' : 'message')
    })
  }

  useEffect(() => {
    if (demo?.a1 && demo?.a2 && demo?.a3 && !demo?.confirm && !demo?.direct) {
      runRequest(demo.a1, demo.a2, demo.a3)
    }
    // снимки собираются один раз при открытии кадра
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const care = [topic?.title, answer1, answer2, answer3].some(
    (line) => line && CARE_PATTERNS.some((pattern) => line.toLowerCase().includes(pattern)),
  )

  const pickGoal = (goalId: string, title: string, sphere: string) => {
    setTopic({ kind: 'chosen', title, sphere, goalId })
    setScene('ask1')
  }

  const pickSphere = (label: string, sphere: string) => {
    // тема всегда становится новой целью: чужую запись не перезаписываем
    setTopic({ kind: 'chip', title: label, sphere, goalId: null })
    setFromTopic(true)
    setAnswer1('')
    setScene('refine')
  }

  const refineQuestion =
    topic && topic.kind === 'chip'
      ? topic.title.charAt(0).toUpperCase() + topic.title.slice(1) + '. Что ближе всего?'
      : ''
  // в ветке тем первый вопрос — уточнение, не открытый «Что сейчас не так?»
  const firstQuestion = fromTopic && refineQuestion ? refineQuestion : QUESTION_NOW

  const pickRefinement = (choice: string) => {
    setAnswer1(choice)
    setScene('ask2')
  }

  const submitRefineOwn = () => {
    const trimmed = refineText.trim()
    if (!trimmed) return
    setAnswer1(trimmed)
    setRefineText('')
    setScene('ask2')
  }

  const submitOther = () => {
    const trimmed = other.trim()
    if (!trimmed) return
    runRequest(answer1, answer2, answer3, trimmed)
  }

  const submitOpen = () => {
    const trimmed = other.trim()
    if (!trimmed || !topic) return
    // названное действие — первый шаг, цель остаётся темой человека:
    // «гулять 15 минут» не переписывает «похудеть» (порча названия цели — как «Буду счастлива»)
    const first = {
      title: cleanStepTitle(cleanEntry(trimmed)),
      days: programDefaultDays(programSlot, takenDays),
      minutes: minutesInTitle(trimmed) ?? 0,
    }
    setDraft({ kind: 'goal', goal: shortLine(topic.title, 80), steps: [first] })
    setProgramSteps([{ ...first, removed: false }])
    setFallbackUsed(true)
    setOther('')
    setScene('goal')
  }

  const submitPickOwn = () => {
    const trimmed = other.trim()
    if (!trimmed) return
    setTopic({ kind: 'words', title: trimmed, sphere: '', goalId: null })
    setOther('')
    setPickOwn(false)
    setScene('ask1')
  }

  // похожая цель — мягкая проверка перед записью: «Это она» пишет шаги в существующую цель
  const similarGoal =
    draft?.kind === 'goal' && topic
      ? findSimilarGoal(
          draft.goal,
          data.goals.filter((goal) => goal.id !== topic.goalId),
        )
      : null

  const confirmInto = (targetId: string | null) => {
    if (draft?.kind === 'goal' && topic) {
      const raw = programSteps ?? draft.steps.map((step) => ({ ...step, removed: false }))
      const steps: StepRecord[] = raw
        .filter((step) => !step.removed)
        // хвост «N минут» из предложения модели не пишем в название: минуты идут полем
        .map((step) => ({
          title: cleanStepTitle(cleanEntry(step.title)),
          days: step.days,
          minutes: stepMinutes(step),
        }))
      // «зачем» — только ответ на «Зачем тебе это?»; в ветке тем этого вопроса нет, «зачем» остаётся пустым
      const vision = answer3.trim()
      confirmProgram(
        targetId,
        draft.goal,
        topic.sphere || 'Своя цель',
        steps,
        answer1.trim() || topic.title,
        vision,
      )
    }
    navigate('/today')
  }

  const confirmPrograms = () => confirmInto(topic?.goalId ?? null)

  const programRows =
    draft?.kind === 'goal'
      ? (programSteps ?? draft.steps.map((step) => ({ ...step, removed: false }))).filter(
          (step) => !step.removed,
        )
      : []
  const stepCount = programRows.length
  // минуты считаем из дней шагов: «в день» при двух днях в неделю обманывает
  const weeklyMinutes = programRows.reduce(
    (sum, step) => sum + stepMinutes(step) * step.days.length,
    0,
  )
  const singleStep = programRows.length === 1 ? programRows[0] : null

  // счётчик «Цель N из N» считает пройденное (собранные программы), а не позицию в списке
  const doneCount = data.goals.filter((goal) => goal.steps.length > 0).length
  // приветствие одно на весь поток: показываем, пока ни одна программа не собрана
  const introSeen = doneCount > 0
  // интервью продолжает только цели без шагов — с готовыми программами работаем с экрана «Цели»
  const openGoals = data.goals.filter((goal) => goal.steps.length === 0)

  if (care) {
    return (
      <main className={pageStyles.page}>
        <ScreenHeader title="Знакомство" />
        <div className={pageStyles.stack}>
          <CompanionDialog>{CARE_FALLBACK}</CompanionDialog>
          <div className={pageStyles.actionsRow}>
            <Button onClick={() => navigate('/week')}>Продолжить</Button>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className={pageStyles.page}>
      <ScreenHeader title="Знакомство" />
      <div className={pageStyles.stack}>
        {data.goals.length > 1 && topic?.goalId ? (
          <p className={styles.goalCounter}>
            Цель {doneCount + 1} из {data.goals.length}
          </p>
        ) : null}
        {!introSeen ? (
          <CompanionDialog>
            Привет! Я буду рядом все 12 недель. Поговорим про твою цель — отвечай своими
            словами, как есть. Это не экзамен
          </CompanionDialog>
        ) : null}
        {topic && scene !== 'pick' && topic.kind !== 'chip' ? (
          <CompanionDialog>
            {topic.kind === 'words'
              ? `Твои слова: „${topic.title}“. Начнём отсюда`
              : `Твой выбор: ${topic.title}. Начнём отсюда`}
          </CompanionDialog>
        ) : null}
        {scene === 'pick' && data.goals.length > 1 ? (
          openGoals.length > 0 ? (
            <>
              <CompanionDialog>Выбрано {countWord(data.goals.length)}. С чего начнём?</CompanionDialog>
              <div className={styles.options}>
                {openGoals.map((goal) => (
                  <OptionButton
                    key={goal.id}
                    label={goal.title}
                    onClick={() => pickGoal(goal.id, goal.title, goal.sphere)}
                  />
                ))}
              </div>
            </>
          ) : (
            <>
              <CompanionDialog>
                У всех целей есть программы. Изменить программу можно на экране «Цели»
              </CompanionDialog>
              <div className={pageStyles.actionsRow}>
                <Button onClick={() => navigate('/goals')}>К целям</Button>
              </div>
            </>
          )
        ) : null}
        {scene === 'pick' && data.goals.length <= 1 ? (
          <>
            <CompanionDialog>{PICK_LINE}</CompanionDialog>
            <div className={styles.options}>
              {DOUBT_CHIPS.map((chip) => (
                <OptionButton
                  key={chip.label}
                  label={chip.label}
                  onClick={() => pickSphere(chip.label, chip.sphere)}
                />
              ))}
            </div>
            {pickOwn ? (
              <form
                className={styles.otherForm}
                onSubmit={(event) => {
                  event.preventDefault()
                  submitPickOwn()
                }}
              >
                <Input
                  label={PICK_OWN_DOOR}
                  hideLabel
                  placeholder={PICK_OWN_PLACEHOLDER}
                  value={other}
                  onChange={(event) => setOther(event.target.value)}
                />
                <Button type="submit" size="sm" disabled={!other.trim()}>
                  Ответить
                </Button>
              </form>
            ) : (
              <button type="button" className={styles.door} onClick={() => setPickOwn(true)}>
                {PICK_OWN_DOOR}
              </button>
            )}
            <div className={pageStyles.actionsRow}>
              <Button variant="secondary" size="sm" onClick={() => navigate('/goals')}>
                Пропустить
              </Button>
            </div>
          </>
        ) : null}
        {scene === 'refine' && topic ? (
          <>
            <CompanionDialog>{refineQuestion}</CompanionDialog>
            <div className={styles.options}>
              {(TOPIC_REFINEMENTS[topic.title] ?? []).map((choice) => (
                <OptionButton key={choice} label={choice} onClick={() => pickRefinement(choice)} />
              ))}
            </div>
            {refineOwn ? (
              <form
                className={styles.otherForm}
                onSubmit={(event) => {
                  event.preventDefault()
                  submitRefineOwn()
                }}
              >
                <Input
                  label={refineQuestion}
                  hideLabel
                  placeholder={REFINE_PLACEHOLDER}
                  value={refineText}
                  onChange={(event) => setRefineText(event.target.value)}
                />
                <Button type="submit" size="sm" disabled={!refineText.trim()}>
                  Ответить
                </Button>
              </form>
            ) : (
              <button type="button" className={styles.door} onClick={() => setRefineOwn(true)}>
                или напиши своими словами
              </button>
            )}
          </>
        ) : null}
        {scene === 'ask1' && data.goals.length > 1 && doneCount > 0 ? (
          <p className={styles.quietHint}>
            {doneCount === 1 ? 'Вторая' : 'Третья'} цель. Те же три вопросы, но про другое
          </p>
        ) : null}
        {scene === 'ask1' ? (
          <QuestionFlow
            question={ask1Again ? NOW_AGAIN : QUESTION_NOW}
            placeholder={examples.now}
            optional
            onAnswer={(answer) => {
              // заглушка переспрашивается один раз, второй раз идём как с пропуском
              if (!ask1Again && isStubAnswer(answer, topic?.title ?? '')) {
                setAsk1Again(true)
                return
              }
              setAnswer1(ask1Again ? '' : answer)
              setScene('ask2')
            }}
            onSkip={() => {
              setAnswer1('')
              setScene('ask2')
            }}
          />
        ) : null}
        {scene === 'ask2' ? (
          <>
            <Exchange question={firstQuestion} answer={answer1} />
            <QuestionFlow
              question={
                ask2Again
                  ? WISH_AGAIN
                  : answer1.trim()
                    ? `Твой ответ: „${echoOf(answer1)}“. ${QUESTION_WISH}`
                    : QUESTION_WISH
              }
              placeholder={examples.wish}
              optional
              onAnswer={(answer) => {
                // заглушка переспрашивается один раз, второй раз идём как с пропуском
                const stub = isStubAnswer(answer, topic?.title ?? '')
                if (!ask2Again && stub) {
                  setAsk2Again(true)
                  return
                }
                const value = ask2Again && stub ? '' : answer
                setAnswer2(value)
                // в ветке тем третий вопрос не задаётся: после «как хочется» — сразу программа
                if (fromTopic) {
                  runRequest(answer1, value, '')
                  return
                }
                setScene('ask3')
              }}
              onSkip={() => {
                setAnswer2('')
                if (fromTopic) {
                  runRequest(answer1, '', '')
                  return
                }
                setScene('ask3')
              }}
            />
          </>
        ) : null}
        {scene === 'ask3' ? (
          <>
            <Exchange question={firstQuestion} answer={answer1} />
            <Exchange question={QUESTION_WISH} answer={answer2} />
            <QuestionFlow
              question={
                ask3Again
                  ? POSSIBLE_AGAIN
                  : answer2.trim()
                    ? `Твой ответ: „${echoOf(answer2)}“. ${QUESTION_POSSIBLE}`
                    : QUESTION_POSSIBLE
              }
              placeholder={examples.why}
              optional
              onAnswer={(answer) => {
                // заглушка переспрашивается один раз, второй раз — пустое «зачем»
                const stub = isStubAnswer(answer, topic?.title ?? '')
                if (!ask3Again && stub) {
                  setAsk3Again(true)
                  return
                }
                const value = ask3Again && stub ? '' : answer
                setAnswer3(value)
                runRequest(answer1, answer2, value)
              }}
              onSkip={() => {
                // первый пропуск — переспрос; второй — идём дальше с пустым «зачем»
                if (!ask3Again) {
                  setAsk3Again(true)
                  return
                }
                setAnswer3('')
                runRequest(answer1, answer2, '')
              }}
            />
          </>
        ) : null}
        {scene === 'waiting' || scene === 'message' || scene === 'openAsk' ? (
          <>
            <Exchange question={firstQuestion} answer={answer1} />
            <Exchange question={QUESTION_WISH} answer={answer2} />
            {fromTopic ? null : <Exchange question={QUESTION_POSSIBLE} answer={answer3} />}
          </>
        ) : null}
        {scene === 'goal' || scene === 'confirmed' ? (
          // карточка-итог вместо повтора вопрос-ответ: три ответа одним взглядом
          <FrameSummary
            rows={
              fromTopic
                ? [{ label: 'Через 12 недель', text: answer2 }]
                : [
                    { label: 'Сейчас', text: answer1 },
                    { label: 'Через 12 недель', text: answer2 },
                    { label: 'Зачем', text: answer3 },
                  ]
            }
          />
        ) : null}
        {collecting ? <p className={styles.collecting}>{WAITING_LINE}</p> : null}
        {scene === 'goal' && draft?.kind === 'goal' ? (
          <>
            {fallbackUsed ? (
              <>
                <CompanionDialog>
                  {topic?.kind === 'chip'
                    ? `Вот цель: ${draft.goal}`
                    : `Вот цель из твоих слов: ${draft.goal}`}
                </CompanionDialog>
                <p className={styles.quietHint}>Теперь первый шаг</p>
              </>
            ) : draft.guessed === true ? (
              <>
                <CompanionDialog>Вот цель: {draft.goal}</CompanionDialog>
                <CompanionDialog>Из твоих слов шаги не собрались. Что сделаешь первым?</CompanionDialog>
              </>
            ) : (
              <>
                <CompanionDialog>
                  {draft.negated
                    ? `Твоя цель словами: „${draft.goal}“. Похоже на правду?`
                    : topic?.kind === 'chip'
                      ? 'Вот цель. Похоже на правду?'
                      : `Вот цель из твоих слов: ${draft.goal}. Похоже на правду?`}
                </CompanionDialog>
                {!draft.negated && topic?.kind === 'chip' ? (
                  <p className={styles.sourceLine}>Твой выбор: „{topic.title}“</p>
                ) : null}
                {/* ответ на вопрос о цели стоит сразу под вопросом, карточка шагов — ниже */}
                <div className={pageStyles.actionsRow}>
                  <Button disabled={stepCount === 0} onClick={() => setScene('confirmed')}>
                    Всё верно
                  </Button>
                  <Button variant="secondary" onClick={() => setScene('other')}>
                    Сказать иначе
                  </Button>
                </div>
                {stepCount === 0 ? (
                  <p className={styles.quietHint}>Назови хотя бы один шаг — и пойдём дальше</p>
                ) : null}
              </>
            )}
            <ProgramFit
              goal={draft.goal}
              compact={!fallbackUsed && (topic?.kind !== 'chip' || draft.guessed === true)}
              addPlaceholder={
                draft.negated && goalWantsInstead(draft.goal)
                  ? 'что будешь делать вместо?'
                  : fallbackUsed || draft.guessed === true
                    ? OWN_STEP_PLACEHOLDER
                    : undefined
              }
              words={fromTopic && answer2.trim() ? answer2.trim() : undefined}
              actions={draft.steps}
              steps={programSteps ?? undefined}
              onStepsChange={setProgramSteps}
              advice={advice}
              adviceBusy={adviceBusy}
              adviceLeft={adviceLeftRef.current}
              adviceOffline={!LIVE_AI}
              onAdvise={advise}
              onAcceptAdvice={acceptAdvice}
              onDismissAdvice={() => setAdvice(null)}
              defaultDays={programDefaultDays(programSlot, takenDays)}
            />
            {fallbackUsed || draft.guessed === true ? (
              <div className={pageStyles.actionsRow}>
                <Button disabled={stepCount === 0} onClick={() => setScene('confirmed')}>
                  Всё верно
                </Button>
                <Button variant="secondary" onClick={() => setScene('other')}>
                  Сказать иначе
                </Button>
              </div>
            ) : null}
          </>
        ) : null}
        {scene === 'confirmed' && draft?.kind === 'goal' ? (
          <>
            {similarGoal ? (
              <Notice>
                Похоже, у тебя уже есть „{similarGoal.title}“. Это то же или новое?
                <div className={pageStyles.actionsRow}>
                  <Button size="sm" onClick={() => confirmInto(similarGoal.id)}>
                    Это она
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => confirmInto(null)}>
                    Новое
                  </Button>
                </div>
              </Notice>
            ) : null}
            <ProgramFit
              goal={draft.goal}
              words={fromTopic && answer2.trim() ? answer2.trim() : undefined}
              actions={draft.steps}
              steps={programSteps ?? undefined}
              onStepsChange={setProgramSteps}
              advice={advice}
              adviceBusy={adviceBusy}
              adviceLeft={adviceLeftRef.current}
              adviceOffline={!LIVE_AI}
              onAdvise={advise}
              onAcceptAdvice={acceptAdvice}
              onDismissAdvice={() => setAdvice(null)}
              defaultDays={programDefaultDays(programSlot, takenDays)}
            />
            {weeklyMinutes > 0 ? (
              <Notice>
                {singleStep
                  ? `Получается ${minutesLabel(stepMinutes(singleStep))}, ${timesLabel(
                      singleStep.days.length,
                    )} в неделю`
                  : `Получается ${minutesLabel(weeklyMinutes)} в неделю`}
                . Много? Уменьшим шаги — программа подстроится
              </Notice>
            ) : null}
            {stepCount === 0 ? (
              <p className={styles.quietHint}>Назови хотя бы один шаг — и подтвердим программу</p>
            ) : null}
            <div className={pageStyles.actionsRow}>
              <Button disabled={stepCount === 0} onClick={confirmPrograms}>
                Подтвердить программу
              </Button>
            </div>
          </>
        ) : null}
        {scene === 'message' && draft?.kind === 'message' ? (
          <>
            <CompanionDialog>{cleanMessage(draft.message)}</CompanionDialog>
            <div className={pageStyles.actionsRow}>
              <Button onClick={() => navigate('/week')}>Продолжить</Button>
            </div>
          </>
        ) : null}
        {scene === 'other' ? (
          <>
            <CompanionDialog>{SAY_OTHER}</CompanionDialog>
            <form
              className={styles.otherForm}
              onSubmit={(event) => {
                event.preventDefault()
                submitOther()
              }}
            >
              <Input
                label={SAY_OTHER}
                hideLabel
                value={other}
                onChange={(event) => setOther(event.target.value)}
              />
              <Button type="submit" size="sm" disabled={!other.trim()}>
                Ответить
              </Button>
            </form>
            <button type="button" className={styles.door} onClick={() => setScene(draft ? 'goal' : 'openAsk')}>
              Вернуться
            </button>
          </>
        ) : null}
        {scene === 'openAsk' && topic ? (
          <>
            <CompanionDialog>{OPEN_QUESTION}</CompanionDialog>
            <form
              className={styles.otherForm}
              onSubmit={(event) => {
                event.preventDefault()
                submitOpen()
              }}
            >
              <Input
                label={OPEN_QUESTION}
                hideLabel
                placeholder={OPEN_PLACEHOLDER}
                value={other}
                onChange={(event) => setOther(event.target.value)}
              />
              <Button type="submit" size="sm" disabled={!other.trim()}>
                Ответить
              </Button>
            </form>
            <button type="button" className={styles.door} onClick={() => navigate('/goals')}>
              Пропустить
            </button>
          </>
        ) : null}
      </div>
    </main>
  )
}
