import { useEffect, useState } from 'react'
import { todayISO } from './dates'

// «сегодня» живёт дольше одного рендера: вкладка, не закрывавшаяся с вечера,
// утром должна увидеть новый день — проверяем на фокус окна и раз в минуту
export function useToday(): string {
  const [today, setToday] = useState(todayISO)
  useEffect(() => {
    const check = () => {
      const next = todayISO()
      setToday((prev) => (prev === next ? prev : next))
    }
    window.addEventListener('focus', check)
    const timer = window.setInterval(check, 60000)
    return () => {
      window.removeEventListener('focus', check)
      window.clearInterval(timer)
    }
  }, [])
  return today
}
