import { plural } from '../../utils/plural'
import styles from './DayProgress.module.css'

type DayProgressProps = {
  count: number
}

export default function DayProgress({ count }: DayProgressProps) {
  return (
    <p className={styles.progress}>
      <svg className={styles.check} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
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
      Сегодня сделано: {count} {plural(count, ['шаг', 'шага', 'шагов'])}
    </p>
  )
}
