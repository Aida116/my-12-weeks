import { useNavigate } from 'react-router-dom'
import pageStyles from './Page.module.css'
import ScreenHeader from '../components/ScreenHeader/ScreenHeader'
import DayProgress from '../components/DayProgress/DayProgress'
import MainActionCard from '../components/MainActionCard/MainActionCard'
import ActionRow from '../components/ActionRow/ActionRow'
import WeekProgress from '../components/WeekProgress/WeekProgress'
import EmptyState from '../components/EmptyState/EmptyState'
import Notice from '../components/Notice/Notice'
import Button from '../components/ui/Button'
import { addMark, removeMark, useAppData, type AppData, type GoalRecord, type StepRecord } from '../lib/store'
import {
  dayHasAnyMark,
  doneCountForDate,
  effectiveMark,
  goalsWithProgram,
  movedCount,
  movedOvernightKeys,
  weekMinutesTotal,
  weekProgressRows,
} from '../lib/derive'
import { addDays, todayISO, weekdayIndex, weekStartISO } from '../lib/dates'
import { stepMinutes } from '../utils/days'
import { plural } from '../utils/plural'

const TODAY = todayISO()

const EMPTY_NO_GOALS = 'Здесь появится твой день — сначала выберем цели'
const EMPTY_NO_PROGRAM = 'Программы ещё не собирались — вернёмся к знакомству'
const REST_DAY_LINE = 'По плану сегодня отдых — шагов на этот день нет'
const MANY_STEPS_LINE = 'Много для одного дня?'

function dayLoadLabel(count: number, minutes: number): string {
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

// „шаг“ → „шаг и ещё шаг“: шагов завтра может быть несколько, перечисляем все
function quoteTitles(titles: string[]): string {
  if (titles.length === 1) return `„${titles[0]}“`
  const all = titles.map((title) => `„${title}“`)
  return `${all.slice(0, -1).join(', ')} и ${all[all.length - 1]}`
}

function stepState(data: AppData, goalId: string, stepIndex: number) {
  const mark = effectiveMark(data.marks, TODAY, goalId, stepIndex)
  const done = mark === 'done' || mark === 'shortened'
  return {
    status: done ? ('done' as const) : ('todo' as const),
    statusLabel: mark === 'shortened' ? 'уменьшено' : undefined,
    dropped: mark === 'removed',
    movedTimes: movedCount(data.marks, goalId, stepIndex),
  }
}

export default function TodayPage() {
  const navigate = useNavigate()
  const data = useAppData()
  const programs = goalsWithProgram(data.goals)
  const pendingGoals = data.goals.filter((goal) => goal.steps.length === 0)
  const weekStart = weekStartISO(TODAY)
  const dayStarted = dayHasAnyMark(data.marks, TODAY)
  const doneCount = doneCountForDate(data.marks, TODAY)
  const progressRows = weekProgressRows(data, weekStart)
  const weekday = weekdayIndex(TODAY) + 1
  const movedIn = movedOvernightKeys(data.marks, TODAY)
  const daySteps: DayStep[] = programs.flatMap((goal) =>
    goal.steps.flatMap((step, stepIndex) => {
      if (step.days.includes(weekday)) return [{ goal, step, stepIndex }]
      if (movedIn.has(`${goal.id}:${stepIndex}`)) return [{ goal, step, stepIndex }]
      return []
    }),
  )
  const main = daySteps[0]
  const mainMark = main ? effectiveMark(data.marks, TODAY, main.goal.id, main.stepIndex) : undefined
  const mainDone = mainMark === 'done' || mainMark === 'shortened'
  const dayLoad = daySteps.reduce((sum, item) => sum + stepMinutes(item.step), 0)
  // пустой день не тупик: показываем, что ждёт завтра
  const tomorrow = addDays(TODAY, 1)
  const tomorrowWeekday = weekdayIndex(tomorrow) + 1
  const tomorrowMoved = movedOvernightKeys(data.marks, tomorrow)
  const tomorrowTitles = programs.flatMap((goal) =>
    goal.steps.flatMap((step, stepIndex) =>
      step.days.includes(tomorrowWeekday) || tomorrowMoved.has(`${goal.id}:${stepIndex}`)
        ? [step.title]
        : [],
    ),
  )
  const tomorrowLine =
    tomorrowTitles.length === 0 ? null : `Завтра — ${quoteTitles(tomorrowTitles)}`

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
        {main ? (
          <>
            {dayStarted ? <DayProgress count={doneCount} /> : null}
            {/* счёт дня честный: шагов столько, сколько нужно, время — сумма полей минут */}
            <p className={pageStyles.tomorrowLine}>{dayLoadLabel(daySteps.length, dayLoad)}</p>
            <MainActionCard
              title={main.step.title}
              sphere={main.goal.sphere}
              done={mainDone}
              onMark={() => addMark(TODAY, main.goal.id, main.stepIndex, 'done')}
              onUnmark={() => removeMark(TODAY, main.goal.id, main.stepIndex)}
            />
            <div className={pageStyles.stagger}>
              {daySteps.slice(1).map(({ goal, step, stepIndex }) => {
                const state = stepState(data, goal.id, stepIndex)
                return (
                  <ActionRow
                    key={`${goal.id}-${stepIndex}`}
                    title={step.title}
                    sphere={goal.sphere}
                    status={state.status}
                    statusLabel={state.statusLabel}
                    dropped={state.dropped}
                    movedTimes={state.movedTimes}
                    onMark={() => addMark(TODAY, goal.id, stepIndex, 'done')}
                    onShorten={() => addMark(TODAY, goal.id, stepIndex, 'shortened')}
                    onMove={() => addMark(TODAY, goal.id, stepIndex, 'moved')}
                    onDrop={() => addMark(TODAY, goal.id, stepIndex, 'removed')}
                  />
                )
              })}
            </div>
            {daySteps.length > 5 ? <p className={pageStyles.tomorrowLine}>{MANY_STEPS_LINE}</p> : null}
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
            <Notice>{REST_DAY_LINE}</Notice>
            {tomorrowLine ? <p className={pageStyles.tomorrowLine}>{tomorrowLine}</p> : null}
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
          </div>
        )}
        <WeekProgress rows={progressRows} minutes={weekMinutesTotal(data, weekStart)} />
        {pendingGoals.length > 0 ? (
          <div className={pageStyles.pendingCard}>
            <span>{pendingGoalsLabel(pendingGoals.length)}</span>
            <Button size="sm" variant="secondary" onClick={() => navigate('/meet')}>
              Разобрать
            </Button>
          </div>
        ) : null}
        <div className={pageStyles.actionsRow}>
          <Button onClick={() => navigate('/review')}>Встретиться с собой</Button>
          <Button variant="secondary" onClick={() => navigate('/week')}>
            Посмотреть неделю
          </Button>
        </div>
      </div>
    </main>
  )
}
