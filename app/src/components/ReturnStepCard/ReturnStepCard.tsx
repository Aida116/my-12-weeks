import Button from '../ui/Button'
import Chip from '../ui/Chip'
import styles from './ReturnStepCard.module.css'

type ReturnStepCardProps = {
  title: string
  sphere: string
  onMakeStep?: () => void
  onOtherStep?: () => void
}

export default function ReturnStepCard({ title, sphere, onMakeStep, onOtherStep }: ReturnStepCardProps) {
  return (
    <div className={styles.card}>
      <span className={styles.label}>Один небольшой шаг</span>
      <div className={styles.head}>
        <Chip>{sphere}</Chip>
        <span className={styles.title}>{title}</span>
      </div>
      <div className={styles.actions}>
        <Button onClick={onMakeStep}>Сделать его</Button>
        <Button variant="secondary" size="sm" onClick={onOtherStep}>
          Другой шаг
        </Button>
      </div>
    </div>
  )
}
