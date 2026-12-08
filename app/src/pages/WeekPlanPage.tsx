import { useNavigate } from 'react-router-dom'
import pageStyles from './Page.module.css'
import ScreenHeader from '../components/ScreenHeader/ScreenHeader'
import WeekPlanList, { type PlanDay } from '../components/WeekPlanList/WeekPlanList'
import EmptyState from '../components/EmptyState/EmptyState'
import { addMark, removeMark, useAppData, type StepMark } from '../lib/store'
import { effectiveMark, goalsWithProgram, movedOvernightKeys, weekNumber } from '../lib/derive'
import { addDays, dayLabel, todayISO, weekStartISO } from '../lib/dates'

const TODAY = todayISO()

const EMPTY_PLAN = 'План недели собирается после знакомства — вернёмся к целям'

// отметить можно только сегодня: прошедший без отметки — «пропущено», не «выполнено» задним числом
function statusOf(mark: StepMark | undefined, date: string, cycleFrom: string) {
  if (mark !== undefined) return mark === 'done' ? ('done' as const) : mark
  if (date < TODAY && date >= cycleFrom) return 'missed' as const
  return 'todo' as const
}

export default function WeekPlanPage() {
  const navigate = useNavigate()
  const data = useAppData()
  const programs = goalsWithProgram(data.goals)

  if (programs.length === 0) {
    return (
      <main className={pageStyles.page}>
        <ScreenHeader title="План недели" />
        <div className={pageStyles.stack}>
          <EmptyState
            message={EMPTY_PLAN}
            actionText={data.goals.length > 0 ? 'Продолжить знакомство' : 'Выбрать цели'}
            onAction={() => navigate(data.goals.length > 0 ? '/meet' : '/goals')}
          />
        </div>
      </main>
    )
  }

  const weekStart = weekStartISO(TODAY)
  const cycleFrom = data.cycleStart ?? TODAY
  const days: PlanDay[] = Array.from({ length: 7 }, (_, dayIndex) => {
    const date = addDays(weekStart, dayIndex)
    const weekday = dayIndex + 1
    const movedIn = movedOvernightKeys(data.marks, date)
    const steps = programs.flatMap((goal) => {
      // программа живёт с даты подтверждения: дни до неё — не «пропущено» и не «выполнено»
      if (goal.programStart !== undefined && date < goal.programStart) return []
      return goal.steps.flatMap((step, stepIndex) => {
        if (!step.days.includes(weekday) && !movedIn.has(`${goal.id}:${stepIndex}`)) return []
        const mark = effectiveMark(data.marks, date, goal.id, stepIndex)
        return [
          {
            title: step.title,
            sphere: goal.sphere,
            status: statusOf(mark, date, cycleFrom),
            markable: date <= TODAY,
            onMark: date === TODAY ? () => addMark(date, goal.id, stepIndex, 'done') : undefined,
            onUnmark:
              mark === 'done' && date <= TODAY
                ? () => removeMark(date, goal.id, stepIndex)
                : undefined,
          },
        ]
      })
    })
    const beforePrograms =
      steps.length === 0 &&
      date >= cycleFrom &&
      programs.some((goal) => goal.programStart !== undefined && date < goal.programStart)
    return {
      label: dayLabel(date),
      isToday: date === TODAY,
      // пустой день: до старта программ — так и пишем, после — отдых по расписанию
      prestart: beforePrograms,
      rest: steps.length === 0 && date >= cycleFrom && !beforePrograms,
      steps,
    }
  })

  return (
    <main className={pageStyles.page}>
      <ScreenHeader title="План недели" />
      <div className={pageStyles.stack}>
        <WeekPlanList
          weekNumber={weekNumber(data)}
          days={days}
          onBackToToday={() => navigate('/today')}
        />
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
    </main>
  )
}
