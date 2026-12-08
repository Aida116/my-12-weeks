import Button from '../ui/Button'
import styles from './SummaryDoors.module.css'

type SummaryDoorsProps = {
  onNewCycle?: () => void
  onPause?: () => void
}

export default function SummaryDoors({ onNewCycle, onPause }: SummaryDoorsProps) {
  return (
    <ul className={styles.doors}>
      <li className={styles.door}>
        <Button onClick={onNewCycle}>Начать новый цикл</Button>
        <span className={styles.caption}>
          Ты уже знаешь, как это бывает — в этот раз можно по-своему
        </span>
      </li>
      <li className={styles.door}>
        <Button variant="secondary" onClick={onPause}>
          Взять паузу
        </Button>
      </li>
      <li className={styles.door}>
        <Button variant="secondary">Завершить</Button>
      </li>
    </ul>
  )
}
