import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { SkillSwapProvider } from './store/SkillSwapContext'
import Landing from './pages/Landing'
import DashboardLayout from './pages/dashboard/DashboardLayout'
import Overview from './pages/dashboard/Overview'
import Marketplace from './pages/dashboard/Marketplace'
import Sessions from './pages/dashboard/Sessions'
import Wallet from './pages/dashboard/Wallet'
import MentorDesk from './pages/dashboard/MentorDesk'
import Leaderboard from './pages/dashboard/Leaderboard'

export default function App() {
  return (
    <SkillSwapProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/app" element={<DashboardLayout />}>
            <Route index element={<Overview />} />
            <Route path="marketplace" element={<Marketplace />} />
            <Route path="sessions" element={<Sessions />} />
            <Route path="wallet" element={<Wallet />} />
            <Route path="mentor" element={<MentorDesk />} />
            <Route path="leaderboard" element={<Leaderboard />} />
          </Route>
          <Route path="*" element={<Landing />} />
        </Routes>
      </BrowserRouter>
    </SkillSwapProvider>
  )
}
