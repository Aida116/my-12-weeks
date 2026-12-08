import type { ReactNode } from 'react'
import styles from './Chip.module.css'

type ChipProps = {
  children: ReactNode
  muted?: boolean
  className?: string
}

export default function Chip({ children, muted = false, className }: ChipProps) {
  const classes = [styles.chip, muted ? styles.muted : '', className ?? '']
    .filter(Boolean)
    .join(' ')
  return <span className={classes}>{children}</span>
}
