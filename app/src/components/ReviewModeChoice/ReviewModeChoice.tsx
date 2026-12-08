import Button from '../ui/Button'
import styles from './ReviewModeChoice.module.css'

const MODES = [
  { id: 'full', title: 'Полная — 5 минут', variant: 'primary' },
  { id: 'quick', title: 'Быстрая — 1 минута', variant: 'secondary' },
  { id: 'skip', title: 'Пропустить', variant: 'secondary' },
] as const

type ReviewModeChoiceProps = {
  onChoose?: (mode: 'full' | 'quick') => void
  onSkip?: () => void
}

export default function ReviewModeChoice({ onChoose, onSkip }: ReviewModeChoiceProps) {
  return (
    <div className={styles.choice}>
      {MODES.map((mode) => (
        <Button
          key={mode.id}
          variant={mode.variant}
          onClick={mode.id === 'skip' ? onSkip : () => onChoose?.(mode.id)}
        >
          {mode.title}
        </Button>
      ))}
    </div>
  )
}
