import { useNavigate } from 'react-router-dom'
import pageStyles from './Page.module.css'
import ScreenHeader from '../components/ScreenHeader/ScreenHeader'
import WeekPlanList, { type PlanDay } from '../components/WeekPlanList/WeekPlanList'
import EmptyState from '../components/EmptyState/EmptyState'
import { addMark, removeMark, useAppData, type StepMark } from '../lib/store'
import { effectiveMark, goalsWithProgram, movedOvernightKeys, weekNumber } from '../lib/derive'
import { addDays, dayLabel, weekStartISO, weekdayIndex } from '../lib/dates'
import { useToday } from '../lib/useToday'
import { stepMinutes } from '../utils/days'
import { plural } from '../utils/plural'

const EMPTY_PLAN = 'План недели собирается после знакомства — вернёмся к целям'

function dayLoadLabel(count: number, minutes: number): string {
  return `${count} ${plural(count, ['шаг', 'шага', 'шагов'])} · ${minutes} ${plural(minutes, ['минута', 'минуты', 'минут'])}`
}

// отметить можно только сегодня: прошедший без отметки — «пропущено», не «выполнено» задним числом
function statusOf(mark: StepMark | undefined, date: string, cycleFrom: string, today: string) {
  if (mark !== undefined) return mark === 'done' ? ('done' as const) : mark
  if (date < today && date >= cycleFrom) return 'missed' as const
  return 'todo' as const
}

export default function WeekPlanPage() {
  const navigate = useNavigate()
  const data = useAppData()
  // «сегодня» пересчитывается само: вкладка, оставшаяся открытой с вечера, утром видит новый день
  const today = useToday()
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

  const weekStart = weekStartISO(today)
  const cycleFrom = data.cycleStart ?? today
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
        const minutes = stepMinutes(step)
        return [
          {
            title: step.title,
            sphere: goal.sphere,
            status: statusOf(mark, date, cycleFrom, today),
            meta: minutes > 0 ? `${minutes} мин` : undefined,
            markable: date <= today,
            onMark: date === today ? () => addMark(date, goal.id, stepIndex, 'done') : undefined,
            // прошлый день заморожен: галочка видна, снять задним числом нельзя
            onUnmark:
              (mark === 'done' || mark === 'shortened') && date === today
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
    // счёт дня честный: шагов столько, сколько нужно, минуты — сумма полей
    const dayMinutes = programs.reduce((sum, goal) => {
      if (goal.programStart !== undefined && date < goal.programStart) return sum
      return (
        sum +
        goal.steps.reduce((goalSum, step, stepIndex) => {
          if (!step.days.includes(weekday) && !movedIn.has(`${goal.id}:${stepIndex}`)) {
            return goalSum
          }
          return goalSum + stepMinutes(step)
        }, 0)
      )
    }, 0)
    return {
      label: dayLabel(date),
      isToday: date === today,
      // пустой день: до старта цикла или программ — так и пишем, после — отдых по расписанию
      prestart: date < cycleFrom || beforePrograms,
      rest: steps.length === 0 && date >= cycleFrom && !beforePrograms,
      loadLabel: steps.length > 0 ? dayLoadLabel(steps.length, dayMinutes) : undefined,
      many: steps.length > 5,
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
          onSummary={() => navigate('/summary')}
          // в воскресенье переносить некуда; на днях без шагов подсказка ни к чему
          showFootnote={weekdayIndex(today) !== 6 && days.some((day) => day.steps.length > 0)}
        />
      </div>
    </main>
  )
}
