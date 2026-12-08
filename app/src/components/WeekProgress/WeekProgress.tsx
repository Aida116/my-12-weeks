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
  minutes?: number
}

export default function WeekProgress({
  rows,
  label = 'Движение недели',
  minutes,
}: WeekProgressProps) {
  return (
    <div className={styles.progress}>
      <span className={styles.label}>{label}</span>
      {rows.length === 0 ? (
        // блок не исчезает и без отметок: движение появится с первой отметкой
        <p className={styles.empty}>Отметок на этой неделе пока нет</p>
      ) : (
        <>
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
          {/* сумма минут сделанного — честный итог недели, не обещание */}
          {minutes !== undefined && minutes > 0 ? (
            <p className={styles.note}>
              {minutes} {plural(minutes, ['минута', 'минуты', 'минут'])} за неделю
            </p>
          ) : null}
        </>
      )}
    </div>
  )
}
