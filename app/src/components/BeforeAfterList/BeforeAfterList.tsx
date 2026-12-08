import styles from './BeforeAfterList.module.css'

type BeforeAfterRow = {
  goal: string
  became: string
  vision: string
}

type BeforeAfterListProps = {
  rows: BeforeAfterRow[]
}

// дорога показывает «стало» и «зачем»: ответ на «что сейчас мешает» — не самооценка для итога
export default function BeforeAfterList({ rows }: BeforeAfterListProps) {
  return (
    <ul className={styles.list}>
      {rows.map((row) => (
        <li key={row.goal} className={styles.goal}>
          <span className={styles.goalTitle}>{row.goal}</span>
          <p className={styles.line}>стало — {row.became}</p>
          {row.vision.trim() ? <p className={styles.vision}>зачем: {row.vision}</p> : null}
        </li>
      ))}
    </ul>
  )
}
