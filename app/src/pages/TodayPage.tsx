import { useNavigate } from 'react-router-dom'
import pageStyles from './Page.module.css'
import ScreenHeader from '../components/ScreenHeader/ScreenHeader'
import DayProgress from '../components/DayProgress/DayProgress'
import ActionRow from '../components/ActionRow/ActionRow'
import WeekProgress from '../components/WeekProgress/WeekProgress'
import EmptyState from '../components/EmptyState/EmptyState'
import Notice from '../components/Notice/Notice'
import Button from '../components/ui/Button'
import { addMark, removeMark, useAppData, type AppData, type GoalRecord, type StepRecord } from '../lib/store'
import {
  dayHasAnyMark,
  doneCountForDate,
  effectiveMarkRecord,
  goalsWithProgram,
  movedOvernightKeys,
  weekMinutesTotal,
  weekProgressRows,
} from '../lib/derive'
import { addDays, weekdayIndex, weekStartISO } from '../lib/dates'
import { useToday } from '../lib/useToday'
import { stepMinutes } from '../utils/days'
import { plural } from '../utils/plural'

const EMPTY_NO_GOALS = 'Здесь появится твой день — сначала выберем цели'
const EMPTY_NO_PROGRAM = 'Программы ещё не собирались — вернёмся к знакомству'
const EMPTY_DAY_LINE = 'На сегодня шагов нет'
const MANY_STEPS_LINE = 'Много для одного дня?'

const WEEKDAY_TO = [
  'в понедельник',
  'во вторник',
  'в среду',
  'в четверг',
  'в пятницу',
  'в субботу',
  'в воскресенье',
]

// шаги без времени не подставляют ноль: строка честна и без «· 0 минут»
function dayLoadLabel(count: number, minutes: number): string {
  if (minutes <= 0) return `${count} ${plural(count, ['шаг', 'шага', 'шагов'])}`
  return `${count} ${plural(count, ['шаг', 'шага', 'шагов'])} · ${minutes} ${plural(minutes, ['минута', 'минуты', 'минут'])}`
}

// цели без шагов разбираются по одной: не молчим, что они ждут
function pendingGoalsLabel(total: number): string {
  const mod10 = total % 10
  const mod100 = total % 100
  if (mod10 === 1 && mod100 !== 11) return `Ещё ${total} цель без шагов`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `Ещё ${total} цели без шагов`
  return `Ещё ${total} целей без шагов`
}

type DayStep = { goal: GoalRecord; step: StepRecord; stepIndex: number }

function stepState(
  data: AppData,
  date: string,
  goalId: string,
  stepIndex: number,
  movedInKeys: Set<string>,
) {
  const markRecord = effectiveMarkRecord(data.marks, date, goalId, stepIndex)
  const mark = markRecord?.mark
  const done = mark === 'done' || mark === 'shortened'
  return {
    status: done ? ('done' as const) : mark === 'moved' ? ('moved' as const) : ('todo' as const),
    statusLabel:
      mark === 'shortened'
        ? markRecord?.shortMinutes
          ? `уменьшено · ${markRecord.shortMinutes} мин`
          : 'уменьшено'
        : mark === 'moved'
          ? 'перенесено на завтра'
          : undefined,
    dropped: mark === 'removed',
    movedIn: movedInKeys.has(`${goalId}:${stepIndex}`),
  }
}

// пустой день честно говорит, когда ближайший шаг, — без подстановки инструкций
function nearestStepDayLabel(date: string, programs: GoalRecord[]): string | null {
  for (let offset = 1; offset <= 7; offset += 1) {
    const next = addDays(date, offset)
    const weekday = weekdayIndex(next) + 1
    const has = programs.some((goal) => goal.steps.some((step) => step.days.includes(weekday)))
    if (has) return offset === 1 ? 'ближайший завтра' : `ближайший ${WEEKDAY_TO[weekday - 1]}`
  }
  return null
}

export default function TodayPage() {
  const navigate = useNavigate()
  const data = useAppData()
  // «сегодня» пересчитывается само: вкладка, оставшаяся открытой с вечера, утром видит новый день
  const today = useToday()
  const programs = goalsWithProgram(data.goals)
  const pendingGoals = data.goals.filter((goal) => goal.steps.length === 0)
  const weekStart = weekStartISO(today)
  const dayStarted = dayHasAnyMark(data.marks, today)
  const doneCount = doneCountForDate(data.marks, today)
  const progressRows = weekProgressRows(data, weekStart)
  const weekday = weekdayIndex(today) + 1
  const movedIn = movedOvernightKeys(data.marks, today)
  const daySteps: DayStep[] = programs.flatMap((goal) =>
    goal.steps.flatMap((step, stepIndex) => {
      if (step.days.includes(weekday)) return [{ goal, step, stepIndex }]
      if (movedIn.has(`${goal.id}:${stepIndex}`)) return [{ goal, step, stepIndex }]
      return []
    }),
  )
  // перенесённые на завтра уезжают и из счёта дня: нагрузка — то, что осталось на сегодня
  const remainingSteps = daySteps.filter(
    ({ goal, stepIndex }) =>
      effectiveMarkRecord(data.marks, today, goal.id, stepIndex)?.mark !== 'moved',
  )
  const remainingCount = remainingSteps.length
  const dayLoad = remainingSteps.reduce((sum, item) => sum + stepMinutes(item.step), 0)
  // шагов на сегодня нет и целей без шагов нет — «Добавить шаг» правит программу первой цели
  const addStepTarget =
    pendingGoals.length > 0 ? '/meet' : programs.length > 0 ? `/program/${programs[0].id}` : '/goals'
  const nearest = nearestStepDayLabel(today, programs)
  const emptyDayLine = nearest ? `${EMPTY_DAY_LINE} — ${nearest}` : EMPTY_DAY_LINE
  // встреча с собой собирается в воскресенье и в понедельник до 21:00 — вне окна кнопки нет
  const reviewOpen = weekday === 7 || (weekday === 1 && new Date().getHours() < 21)

  if (programs.length === 0) {
    return (
      <main className={pageStyles.page}>
        <ScreenHeader title="Моя жизнь сегодня" icon="sun" />
        <div className={pageStyles.stack}>
          <EmptyState
            message={data.goals.length > 0 ? EMPTY_NO_PROGRAM : EMPTY_NO_GOALS}
            actionText={data.goals.length > 0 ? 'Продолжить знакомство' : 'Выбрать цели'}
            onAction={() => navigate(data.goals.length > 0 ? '/meet' : '/goals')}
          />
        </div>
      </main>
    )
  }

  return (
    <main className={pageStyles.page}>
      <ScreenHeader title="Моя жизнь сегодня" icon="sun" />
      <div className={pageStyles.stack}>
        {daySteps.length > 0 ? (
          <>
            {/* полоска дня — только когда есть что показывать: «сделано: 0» рядом с переносом ничего не сообщает */}
            {dayStarted && doneCount > 0 ? <DayProgress count={doneCount} /> : null}
            {/* счёт дня честный: шагов столько, сколько нужно, время — сумма полей минут */}
            <p className={pageStyles.tomorrowLine}>{dayLoadLabel(remainingCount, dayLoad)}</p>
            {/* один список шагов, у каждого одинаковые действия — без «главного» */}
            <div className={pageStyles.stagger}>
              {daySteps.map(({ goal, step, stepIndex }) => {
                const state = stepState(data, today, goal.id, stepIndex, movedIn)
                return (
                  <ActionRow
                    key={`${goal.id}-${stepIndex}`}
                    title={step.title}
                    sphere={goal.sphere}
                    status={state.status}
                    statusLabel={state.statusLabel}
                    dropped={state.dropped}
                    movedIn={state.movedIn}
                    hasMinutes={stepMinutes(step) > 0}
                    onMark={() => addMark(today, goal.id, stepIndex, 'done')}
                    onShorten={(minutes) => addMark(today, goal.id, stepIndex, 'shortened', minutes)}
                    onMove={() => addMark(today, goal.id, stepIndex, 'moved')}
                    onDrop={() => addMark(today, goal.id, stepIndex, 'removed')}
                    onUnmark={() => removeMark(today, goal.id, stepIndex)}
                  />
                )
              })}
            </div>
            {remainingCount > 5 ? <p className={pageStyles.tomorrowLine}>{MANY_STEPS_LINE}</p> : null}
            <div className={pageStyles.doorsRow}>
              <button
                type="button"
                className={pageStyles.quietDoor}
                onClick={() => navigate('/meet')}
              >
                Другой шаг
              </button>
              <span className={pageStyles.doorsDot} aria-hidden="true">·</span>
              <button
                type="button"
                className={pageStyles.quietDoor}
                onClick={() => navigate('/goals')}
              >
                Другая цель
              </button>
            </div>
          </>
        ) : (
          <div className={pageStyles.restGroup}>
            <Notice>{emptyDayLine}</Notice>
            <div className={pageStyles.actionsRow}>
              <Button onClick={() => navigate(addStepTarget)}>Добавить шаг</Button>
            </div>
          </div>
        )}
        <WeekProgress rows={progressRows} minutes={weekMinutesTotal(data, weekStart)} />
        {pendingGoals.length > 0 ? (
          <div className={pageStyles.pendingCard}>
            <span>{pendingGoalsLabel(pendingGoals.length)}</span>
            <Button size="sm" variant="secondary" onClick={() => navigate('/meet')}>
              Добавить шаги
            </Button>
          </div>
        ) : null}
        <div className={pageStyles.actionsRow}>
          {reviewOpen ? (
            <Button onClick={() => navigate('/review')}>Встретиться с собой</Button>
          ) : null}
          <Button variant="secondary" onClick={() => navigate('/week')}>
            Посмотреть неделю
          </Button>
        </div>
      </div>
    </main>
  )
}
