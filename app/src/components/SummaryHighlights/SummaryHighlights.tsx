import styles from './SummaryHighlights.module.css'

type SummaryHighlightsProps = {
  achievements: string[]
  unfinished: string[]
  returnsCount: number
}

export default function SummaryHighlights({
  achievements,
  unfinished,
  returnsCount,
}: SummaryHighlightsProps) {
  return (
    <div className={styles.highlights}>
      <span className={styles.label}>Получилось:</span>
      <ul className={styles.list}>
        {achievements.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {unfinished.length > 0 ? (
        <p className={styles.line}>
          Не дошло до конца: {unfinished.join(', ')}. Так бывает — это не провал; можно взять их в
          новый цикл
        </p>
      ) : null}
      <p className={styles.line}>
        Возвращений за цикл: {returnsCount}. Паузы случались, а цикл продолжался. Это не серия —
        это навык
      </p>
    </div>
  )
}
