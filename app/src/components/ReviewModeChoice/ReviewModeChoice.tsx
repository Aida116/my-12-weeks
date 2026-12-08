import Button from '../ui/Button'
import styles from './ReviewModeChoice.module.css'

const MODES = [
  {
    id: 'full',
    title: 'Полная — 2 минуты',
    note: 'вопросы о неделе и предложение на следующую',
    variant: 'primary',
  },
  {
    id: 'quick',
    title: 'Быстрая — 1 минута',
    note: 'один вопрос: что получилось',
    variant: 'secondary',
  },
  {
    id: 'skip',
    title: 'Пропустить',
    note: 'без вопросов — план остаётся',
    variant: 'secondary',
  },
] as const

type ReviewModeChoiceProps = {
  onChoose?: (mode: 'full' | 'quick') => void
  onSkip?: () => void
}

export default function ReviewModeChoice({ onChoose, onSkip }: ReviewModeChoiceProps) {
  return (
    <div className={styles.choice}>
      {MODES.map((mode) => (
        <div key={mode.id} className={styles.modeRow}>
          <Button
            variant={mode.variant}
            onClick={mode.id === 'skip' ? onSkip : () => onChoose?.(mode.id)}
          >
            {mode.title}
          </Button>
          <span className={styles.modeNote}>{mode.note}</span>
        </div>
      ))}
    </div>
  )
}
