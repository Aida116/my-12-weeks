import styles from './BeforeAfterList.module.css'

type BeforeAfterRow = {
  goal: string
  was: string
  became: string
  vision: string
}

type BeforeAfterListProps = {
  rows: BeforeAfterRow[]
}

export default function BeforeAfterList({ rows }: BeforeAfterListProps) {
  return (
    <ul className={styles.list}>
      {rows.map((row) => (
        <li key={row.goal} className={styles.goal}>
          <span className={styles.goalTitle}>{row.goal}</span>
          <p className={styles.line}>
            было «{row.was}», стало — {row.became}
          </p>
          <p className={styles.vision}>зачем: {row.vision}</p>
        </li>
      ))}
    </ul>
  )
}
