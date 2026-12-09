import Button from '../ui/Button'
import styles from './SummaryDoors.module.css'

type SummaryDoorsProps = {
  // «Начать новый цикл» и «Завершить» появляются только на 12-й неделе: раньше предлагать нечего
  showNewCycle?: boolean
  onNewCycle?: () => void
  onPause?: () => void
  onFinish?: () => void
}

export default function SummaryDoors({
  showNewCycle = true,
  onNewCycle,
  onPause,
  onFinish,
}: SummaryDoorsProps) {
  return (
    <ul className={styles.doors}>
      {showNewCycle ? (
        <li className={styles.door}>
          <Button onClick={onNewCycle}>Начать новый цикл</Button>
          <span className={styles.caption}>
            Ты уже знаешь, как это бывает — в этот раз можно по-своему
          </span>
        </li>
      ) : null}
      {showNewCycle ? (
        <li className={styles.door}>
          <Button variant="secondary" onClick={onFinish}>
            Завершить
          </Button>
          <span className={styles.caption}>Итоги останутся здесь — вернёшься, когда захочешь</span>
        </li>
      ) : null}
      <li className={styles.door}>
        <Button variant="secondary" onClick={onPause}>
          Взять паузу
        </Button>
      </li>
    </ul>
  )
}
