import { Link, useLocation, useNavigate } from 'react-router-dom'
import styles from './TopBar.module.css'

const BACK_TO: Record<string, string> = {
  '/goals': '/',
  '/meet': '/goals',
  // с плана «‹» ведёт к целям: «Вернуться к сегодня» уже есть кнопкой внутри списка
  '/week': '/goals',
  '/return': '/today',
  '/review': '/today',
  '/summary': '/today',
  '/blocks': '/',
  '/admin': '/',
}

export default function TopBar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const backTo = BACK_TO[pathname] ?? (pathname.startsWith('/program/') ? '/goals' : undefined)
  if (!backTo) return null
  return (
    <header className={styles.bar}>
      <button type="button" className={styles.back} aria-label="Назад" onClick={() => navigate(backTo)}>
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path
            d="M15 5l-7 7 7 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <Link to="/" className={styles.brand}>
        <span className={styles.name}>Свои 12 недель</span>
      </Link>
    </header>
  )
}
