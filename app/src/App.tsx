import { Navigate, Route, Routes } from 'react-router-dom'
import styles from './App.module.css'
import TopBar from './components/TopBar/TopBar'
import Notice from './components/Notice/Notice'
import HomePage from './pages/HomePage'
import GoalsPage from './pages/GoalsPage'
import MeetCompanionPage from './pages/MeetCompanionPage'
import EditProgramPage from './pages/EditProgramPage'
import TodayPage from './pages/TodayPage'
import WeekPlanPage from './pages/WeekPlanPage'
import ReturnPage from './pages/ReturnPage'
import ReviewPage from './pages/ReviewPage'
import SummaryPage from './pages/SummaryPage'
import BlocksPage from './pages/BlocksPage'
import AdminPage from './pages/AdminPage'
import { useStorageWarning } from './lib/store'

const STORAGE_WARNING =
  'Не получилось сохранить на телефон. На экране всё видно, но после закрытия вкладки может пропасть — попробуй отметить ещё раз или перепиши важное на бумагу'

export default function App() {
  const devRoutes = import.meta.env.DEV ? <Route path="/blocks" element={<BlocksPage />} /> : null
  const storageWarning = useStorageWarning()
  return (
    <div className={styles.app}>
      <TopBar />
      {storageWarning ? (
        <div className={styles.storageNotice}>
          <Notice kind="error">{STORAGE_WARNING}</Notice>
        </div>
      ) : null}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/goals" element={<GoalsPage />} />
        <Route path="/meet" element={<MeetCompanionPage />} />
        <Route path="/program/:goalId" element={<EditProgramPage />} />
        <Route path="/today" element={<TodayPage />} />
        <Route path="/week" element={<WeekPlanPage />} />
        <Route path="/return" element={<ReturnPage />} />
        <Route path="/review" element={<ReviewPage />} />
        <Route path="/summary" element={<SummaryPage />} />
        {/* «Что помнит приложение» — экран данных пользователя, живёт и в сборке */}
        <Route path="/admin" element={<AdminPage />} />
        {devRoutes}
        {/* неизвестный адрес — тихо на начало, без белого экрана */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}
