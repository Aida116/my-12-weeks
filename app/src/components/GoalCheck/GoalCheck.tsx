import { useState } from 'react'
import Button from '../ui/Button'
import styles from './GoalCheck.module.css'

export default function GoalCheck() {
  const [chosen, setChosen] = useState<'replace' | 'keep' | null>(null)
  return (
    <div className={styles.check}>
      <p className={styles.text}>
        Все цели ещё твои? Одну можно заменить — цикл продолжится, сделанное сохранится
      </p>
      <div className={styles.actions}>
        <Button
          variant={chosen === 'replace' ? 'primary' : 'secondary'}
          disabled={chosen !== null && chosen !== 'replace'}
          onClick={() => setChosen('replace')}
        >
          Заменить цель
        </Button>
        <Button
          variant={chosen === 'keep' ? 'primary' : 'secondary'}
          disabled={chosen !== null && chosen !== 'keep'}
          onClick={() => setChosen('keep')}
        >
          Оставить как есть
        </Button>
      </div>
    </div>
  )
}
