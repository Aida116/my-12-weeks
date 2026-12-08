import { useState } from 'react'
import Button from '../ui/Button'
import styles from './GoalSignal.module.css'

type GoalSignalProps = {
  goal: string
}

type GoalChoice = 'keep' | 'replace' | 'defer'

export default function GoalSignal({ goal }: GoalSignalProps) {
  const [choice, setChoice] = useState<GoalChoice | null>(null)
  return (
    <div className={styles.signal}>
      <p className={styles.text}>
        {goal} — две недели без отметок. Оставить, заменить или отложить до следующего цикла?
      </p>
      <div className={styles.actions}>
        <Button
          variant={choice === 'keep' ? 'primary' : 'secondary'}
          size="sm"
          disabled={choice !== null && choice !== 'keep'}
          onClick={() => setChoice('keep')}
        >
          Оставить
        </Button>
        <Button
          variant={choice === 'replace' ? 'primary' : 'secondary'}
          size="sm"
          disabled={choice !== null && choice !== 'replace'}
          onClick={() => setChoice('replace')}
        >
          Заменить
        </Button>
        <Button
          variant={choice === 'defer' ? 'primary' : 'secondary'}
          size="sm"
          disabled={choice !== null && choice !== 'defer'}
          onClick={() => setChoice('defer')}
        >
          Отложить
        </Button>
      </div>
    </div>
  )
}
