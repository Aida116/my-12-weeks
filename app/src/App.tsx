import { Navigate, Route, Routes } from 'react-router-dom'
import styles from './App.module.css'
import TopBar from './components/TopBar/TopBar'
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

export default function App() {
  const devRoutes = import.meta.env.DEV ? (
    <>
      <Route path="/blocks" element={<BlocksPage />} />
      <Route path="/admin" element={<AdminPage />} />
    </>
  ) : null
  return (
    <div className={styles.app}>
      <TopBar />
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
        {devRoutes}
        {/* неизвестный адрес (в сборке и /admin) — тихо на начало, без белого экрана */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}
