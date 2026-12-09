import Button from '../ui/Button'
import Chip from '../ui/Chip'
import Notice from '../Notice/Notice'
import styles from './WeekPlanList.module.css'

type StepStatus = 'todo' | 'done' | 'missed' | 'moved' | 'shortened' | 'removed'

export type PlanStep = {
  title: string
  sphere: string
  status: StepStatus
  meta?: string
  markable?: boolean
  onMark?: () => void
  onUnmark?: () => void
}

export type PlanDay = {
  label: string
  isToday?: boolean
  rest?: boolean
  prestart?: boolean
  loadLabel?: string
  many?: boolean
  steps: PlanStep[]
}

type WeekPlanListProps = {
  weekNumber: number
  trimmed?: boolean
  days: PlanDay[]
  onBackToToday?: () => void
  onSummary?: () => void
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
  onSummary,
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
            {/* счёт дня — информация, не ограничение */}
            {day.loadLabel ? <p className={styles.loadLine}>{day.loadLabel}</p> : null}
            {day.many ? <p className={styles.loadLine}>Много для одного дня?</p> : null}
            <ul className={styles.steps}>
              {day.prestart ? <li className={styles.restLine}>до начала программ</li> : null}
              {day.rest ? <li className={styles.restLine}>отдых по расписанию</li> : null}
              {day.steps.map((step) => (
                <li key={step.title} className={styles.step}>
                  {/* уменьшенный шаг засчитан — галочка как у выполненного */}
                  {step.status === 'done' || step.status === 'shortened' ? (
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
                      step.status === 'done' || step.status === 'shortened' ? styles.doneTitle : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {step.title}
                  </span>
                  <span className={styles.chips}>
                    <Chip muted={step.status !== 'todo'}>{step.sphere}</Chip>
                    {/* минуты рядом со сферой: на плане тот же формат, что в программе */}
                    {step.meta ? <Chip muted={step.status !== 'todo'}>{step.meta}</Chip> : null}
                    {step.status !== 'todo' && step.status !== 'done' ? (
                      <Chip muted>{STATUS_LABEL[step.status]}</Chip>
                    ) : null}
                  </span>
                  {step.status === 'todo' && step.markable !== false ? (
                    <Button size="sm" onClick={step.onMark}>
                      Отметить
                    </Button>
                  ) : null}
                  {step.onUnmark && step.markable !== false ? (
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
        <p className={styles.footnote}>Не успел — перенеси на экране «Сегодня»</p>
      ) : null}
      {onSummary ? (
        <button type="button" className={styles.summaryDoor} onClick={onSummary}>
          Итог цикла · неделя {weekNumber} из 12 ›
        </button>
      ) : null}
    </section>
  )
}
