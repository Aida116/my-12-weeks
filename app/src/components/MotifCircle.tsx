type MotifCircleProps = {
  className?: string
}

export default function MotifCircle({ className }: MotifCircleProps) {
  return (
    <svg className={className} width="48" height="48" viewBox="0 0 72 72" aria-hidden="true" focusable="false">
      <circle cx="36" cy="36" r="30" fill="var(--color-accent)" />
    </svg>
  )
}
