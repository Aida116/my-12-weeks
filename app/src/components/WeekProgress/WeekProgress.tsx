import { plural } from '../../utils/plural'
import styles from './WeekProgress.module.css'

type WeekProgressRow = {
  action: string
  done: number
  total: number
  note?: string
}

type WeekProgressProps = {
  rows: WeekProgressRow[]
  label?: string
}

export default function WeekProgress({ rows, label = 'Движение недели' }: WeekProgressProps) {
  return (
    <div className={styles.progress}>
      <span className={styles.label}>{label}</span>
      <ul className={styles.list}>
        {rows.map((row) => (
          <li key={row.action} className={styles.row}>
            <p className={styles.line}>
              {row.action} — {row.done} из {row.total}{' '}
              {plural(row.total, ['дня', 'дней', 'дней'])}
            </p>
            {row.note ? <p className={styles.note}>{row.note}</p> : null}
          </li>
        ))}
      </ul>
    </div>
  )
}
