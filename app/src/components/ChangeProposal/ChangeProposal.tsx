import { useState } from 'react'
import Button from '../ui/Button'
import styles from './ChangeProposal.module.css'

type ChangeProposalProps = {
  goal: string
  proposal: string
}

export default function ChangeProposal({ goal, proposal }: ChangeProposalProps) {
  const [chosen, setChosen] = useState<'accept' | 'keep' | null>(null)
  return (
    <div className={styles.proposal}>
      <p className={styles.text}>
        Одно изменение на следующую неделю, по цели {goal}: {proposal}. Хочешь — оставим всё
        как есть
      </p>
      <div className={styles.actions}>
        <Button
          variant={chosen === 'accept' ? 'primary' : 'secondary'}
          size="sm"
          disabled={chosen !== null && chosen !== 'accept'}
          onClick={() => setChosen('accept')}
        >
          Принять изменения
        </Button>
        <Button
          variant={chosen === 'keep' ? 'primary' : 'secondary'}
          size="sm"
          disabled={chosen !== null && chosen !== 'keep'}
          onClick={() => setChosen('keep')}
        >
          Оставить как есть
        </Button>
      </div>
    </div>
  )
}
