import Button from '../ui/Button'
import SphereIcon, { sphereIconKind } from '../ui/SphereIcon'
import styles from './MainActionCard.module.css'

type MainActionCardProps = {
  title: string
  sphere: string
  note?: string
  done?: boolean
  onMark?: () => void
  onUnmark?: () => void
}

export default function MainActionCard({
  title,
  sphere,
  note = 'Шаг предлагает Компаньон — оставить или поменять, решаешь ты',
  done = false,
  onMark,
  onUnmark,
}: MainActionCardProps) {
  const kind = sphereIconKind(sphere)
  return (
    <div className={[styles.card, done ? styles.cardDone : ''].filter(Boolean).join(' ')}>
      {/* первый шаг дня — без звания «главного»: шагов столько, сколько нужно */}
      <span className={styles.label}>Сегодня</span>
      {kind ? (
        <span className={styles.sphereBadge}>
          <SphereIcon kind={kind} />
          {sphere}
        </span>
      ) : null}
      <p className={styles.title}>
        {done ? (
          <svg className={styles.check} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path
              d="M5 13l4 4 10-10"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : null}
        {title}
      </p>
      {done ? null : <p className={styles.note}>{note}</p>}
      {done ? (
        <Button variant="secondary" onClick={onUnmark}>Снять</Button>
      ) : (
        <Button variant="secondary" onClick={onMark}>Отметить</Button>
      )}
    </div>
  )
}
