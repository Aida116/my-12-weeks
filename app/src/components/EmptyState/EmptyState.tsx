import Button from '../ui/Button'
import styles from './EmptyState.module.css'

type EmptyStateProps = {
  message: string
  actionText?: string
  onAction?: () => void
}

export default function EmptyState({ message, actionText, onAction }: EmptyStateProps) {
  return (
    <div className={styles.empty}>
      <p className={styles.message}>{message}</p>
      {actionText ? (
        <Button variant="secondary" onClick={onAction}>
          {actionText}
        </Button>
      ) : null}
    </div>
  )
}
