import styles from './ScreenIcon.module.css'

export type ScreenIconKind = 'sun' | 'cup' | 'star'

type ScreenIconProps = {
  kind: ScreenIconKind
  className?: string
}

export default function ScreenIcon({ kind, className }: ScreenIconProps) {
  const classes = [styles.icon, className].filter(Boolean).join(' ')
  return (
    <svg
      className={classes}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="var(--color-accent)"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {kind === 'sun' ? (
        <>
          <circle cx="12" cy="12" r="5.5" pathLength={1} />
          <path
            d="M12 2.5v2.5 M12 19v2.5 M2.5 12H5 M19 12h2.5 M5.3 5.3l1.8 1.8 M16.9 16.9l1.8 1.8 M5.3 18.7l1.8-1.8 M16.9 7.1l1.8-1.8"
            pathLength={1}
          />
        </>
      ) : null}
      {kind === 'cup' ? (
        <>
          <path
            d="M4.5 9.5h13v5.5a5.5 5.5 0 0 1-5.5 5.5h-2a5.5 5.5 0 0 1-5.5-5.5z"
            pathLength={1}
          />
          <path d="M17.5 11h1.6a2.7 2.7 0 0 1 0 5.4h-1.8" pathLength={1} />
          <path
            d="M9.5 6.5c0-1.5 1.5-1.5 1.5-3 M13.5 6.5c0-1.5 1.5-1.5 1.5-3"
            pathLength={1}
          />
        </>
      ) : null}
      {kind === 'star' ? (
        <path
          d="M12 3.5v5 M12 15.5v5 M3.5 12h5 M15.5 12h5 M6 6l2.5 2.5 M15.5 15.5L18 18 M6 18l2.5-2.5 M15.5 8.5L18 6"
          strokeWidth="1.6"
          pathLength={1}
        />
      ) : null}
    </svg>
  )
}
