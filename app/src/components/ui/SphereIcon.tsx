export type SphereIconKind = 'health' | 'growth' | 'career' | 'finance' | 'relations' | 'life'

type SphereIconProps = {
  kind: SphereIconKind
  className?: string
}

export default function SphereIcon({ kind, className }: SphereIconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {kind === 'health' ? (
        <>
          <circle cx="12" cy="12" r="4.1" />
          <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
        </>
      ) : null}
      {kind === 'growth' ? (
        <path d="M12 21v-8M12 13C12 9.2 9.4 6.6 5.6 6.6 5.6 10.4 8.2 13 12 13ZM12 10.6C12 7.6 14.4 5.2 17.4 5.2 17.4 8.2 15 10.6 12 10.6Z" />
      ) : null}
      {kind === 'career' ? (
        <path d="M12 19V6.8M6.7 12.1 12 6.8l5.3 5.3" />
      ) : null}
      {kind === 'finance' ? (
        <>
          <circle cx="12" cy="12" r="7.6" />
          <path d="M9.6 16V8h2.9a2.3 2.3 0 0 1 0 4.6H9.6M8.1 12.6h4.5" />
        </>
      ) : null}
      {kind === 'relations' ? (
        <path d="M12 20.2C8.9 17.9 4.1 14.4 3.3 10.6 2.7 7.5 4.9 4.9 7.7 4.9 9.4 4.9 10.9 5.9 12 7.4 13.1 5.9 14.6 4.9 16.3 4.9 19.1 4.9 21.3 7.5 20.7 10.6 19.9 14.4 15.1 17.9 12 20.2Z" />
      ) : null}
      {kind === 'life' ? (
        <path d="M4.6 11.4 12 4.6l7.4 6.8M6.6 9.7V19.4h10.8V9.7M10.3 19.4v-4.3h3.4v4.3" />
      ) : null}
    </svg>
  )
}

const SPHERE_KINDS: Record<string, SphereIconKind> = {
  'Здоровье и энергия': 'health',
  'Личное развитие': 'growth',
  'Карьера и реализация': 'career',
  Финансы: 'finance',
  Отношения: 'relations',
  'Качество жизни': 'life',
}

export function sphereIconKind(title: string): SphereIconKind | undefined {
  return SPHERE_KINDS[title]
}
