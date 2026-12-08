import ScreenIcon, { type ScreenIconKind } from '../ui/ScreenIcon'
import styles from './ScreenHeader.module.css'

type ScreenHeaderProps = {
  title: string
  lead?: string
  level?: 'h1' | 'h2'
  icon?: ScreenIconKind
}

export default function ScreenHeader({ title, lead, level = 'h1', icon }: ScreenHeaderProps) {
  const Heading = level
  return (
    <header className={styles.header}>
      <div className={styles.row}>
        <div>
          <Heading className={styles.title}>{title}</Heading>
          {lead ? <p className={styles.lead}>{lead}</p> : null}
        </div>
        {icon ? <ScreenIcon kind={icon} className={styles.icon} /> : null}
      </div>
    </header>
  )
}
