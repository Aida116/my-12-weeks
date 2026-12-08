import Button from '../ui/Button'
import Chip from '../ui/Chip'
import Notice from '../Notice/Notice'
import styles from './WeekPlanList.module.css'

type StepStatus = 'todo' | 'done' | 'missed' | 'moved' | 'shortened' | 'removed'

export type PlanStep = {
  title: string
  sphere: string
  status: StepStatus
  markable?: boolean
  onMark?: () => void
  onUnmark?: () => void
}

export type PlanDay = {
  label: string
  isToday?: boolean
  rest?: boolean
  prestart?: boolean
  steps: PlanStep[]
}

type WeekPlanListProps = {
  weekNumber: number
  trimmed?: boolean
  days: PlanDay[]
  onBackToToday?: () => void
  showFootnote?: boolean
}

const STATUS_LABEL: Record<'missed' | 'moved' | 'shortened' | 'removed', string> = {
  missed: 'пропущено',
  moved: 'перенесено',
  shortened: 'уменьшено',
  removed: 'убрано',
}

export default function WeekPlanList({
  weekNumber,
  trimmed = false,
  days,
  onBackToToday,
  showFootnote = true,
}: WeekPlanListProps) {
  const scrollToToday = () => {
    document.getElementById('week-today')?.scrollIntoView({ block: 'start' })
  }
  return (
    <section className={styles.plan}>
      <div className={styles.stickyBar}>
        <Button variant="secondary" size="sm" onClick={onBackToToday ?? scrollToToday}>
          Вернуться к сегодня
        </Button>
      </div>
      <h2 className={styles.title}>Неделя {weekNumber} из 12</h2>
      {trimmed ? (
        <Notice>План пересчитан под оставшиеся дни — по всем целям, долг не копится</Notice>
      ) : null}
      <div className={styles.days}>
        {days.map((day) => (
          <section
            key={day.label}
            id={day.isToday ? 'week-today' : undefined}
            className={[styles.day, day.isToday ? styles.today : ''].filter(Boolean).join(' ')}
          >
            <h3 className={styles.dayTitle}>
              {day.label}
              {day.isToday ? <span className={styles.todayMark}>сегодня</span> : null}
            </h3>
            <ul className={styles.steps}>
              {day.prestart ? <li className={styles.restLine}>до начала программ</li> : null}
              {day.rest ? <li className={styles.restLine}>отдых по расписанию</li> : null}
              {day.steps.map((step) => (
                <li key={step.title} className={styles.step}>
                  {step.status === 'done' ? (
                    <svg
                      className={styles.check}
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path
                        d="M5 13l4 4 10-10"
                        pathLength="1"
                        fill="none"
                        stroke="var(--color-success)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : null}
                  <span
                    className={[
                      styles.stepTitle,
                      step.status === 'done' ? styles.doneTitle : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {step.title}
                  </span>
                  <span className={styles.chips}>
                    <Chip muted={step.status !== 'todo'}>{step.sphere}</Chip>
                    {step.status !== 'todo' && step.status !== 'done' ? (
                      <Chip muted>{STATUS_LABEL[step.status]}</Chip>
                    ) : null}
                  </span>
                  {step.status === 'todo' && step.markable !== false ? (
                    <Button size="sm" onClick={step.onMark}>
                      Отметить
                    </Button>
                  ) : null}
                  {step.status === 'done' && step.markable !== false && step.onUnmark ? (
                    <Button size="sm" variant="secondary" onClick={step.onUnmark}>
                      Снять
                    </Button>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {showFootnote ? (
        <p className={styles.footnote}>Не успел — шаг можно перенести на завтра</p>
      ) : null}
    </section>
  )
}
