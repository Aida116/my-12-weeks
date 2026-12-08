import styles from './CycleStrip.module.css'

type CycleStripProps = {
  week: number
}

// 12 клеток: залита текущая неделя, остальные контуром — без подписей и цифр
export default function CycleStrip({ week }: CycleStripProps) {
  const filled = Math.max(1, Math.min(week, 12))
  return (
    <ol className={styles.strip} aria-label={`Неделя ${filled} из 12`}>
      {Array.from({ length: 12 }, (_, index) => (
        <li key={index} className={index < filled ? styles.cellDone : styles.cell} />
      ))}
    </ol>
  )
}
