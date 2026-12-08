import type { ReactNode } from 'react'
import styles from './Notice.module.css'

type NoticeKind = 'info' | 'success' | 'error' | 'loading'

type NoticeProps = {
  kind?: NoticeKind
  children: ReactNode
}

export default function Notice({ kind = 'info', children }: NoticeProps) {
  const kindClass =
    kind === 'success'
      ? styles.success
      : kind === 'error'
        ? styles.error
        : kind === 'loading'
          ? styles.loading
          : ''
  return <p className={[styles.notice, kindClass].filter(Boolean).join(' ')}>{children}</p>
}
