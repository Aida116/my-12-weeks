import styles from './FrameSummary.module.css'

type FrameSummaryRow = {
  label: string
  text: string
}

type FrameSummaryProps = {
  rows: FrameSummaryRow[]
}

// карточка-итог рамки: три ответа человека одним взглядом перед подтверждением
export default function FrameSummary({ rows }: FrameSummaryProps) {
  const filled = rows.filter((row) => row.text.trim())
  if (filled.length === 0) return null
  return (
    <div className={styles.card}>
      {filled.map((row) => (
        <p key={row.label} className={styles.row}>
          <span className={styles.label}>{row.label}:</span> {row.text}
        </p>
      ))}
    </div>
  )
}
