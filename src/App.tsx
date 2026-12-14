import { Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import DashboardLayout from './pages/dashboard/DashboardLayout'
import Overview from './pages/dashboard/Overview'
import Marketplace from './pages/dashboard/Marketplace'
import Wallet from './pages/dashboard/Wallet'
import Sessions from './pages/dashboard/Sessions'
import MentorDesk from './pages/dashboard/MentorDesk'
import Leaderboard from './pages/dashboard/Leaderboard'
import Matches from './pages/dashboard/Matches'
import Messages from './pages/dashboard/Messages'
import Profile from './pages/dashboard/Profile'
import Progress from './pages/dashboard/Progress'
import Roadmaps from './pages/dashboard/Roadmaps'
import Community from './pages/dashboard/Community'
import { Circles, Groups, Resources, Events } from './pages/dashboard/CommunityExtra'
import Discover from './pages/dashboard/Discover'
import SessionWorkspace from './pages/dashboard/SessionWorkspace'
import { SkillSwapProvider } from './store/SkillSwapContext'

const HeroCanvas = lazy(() => import('./components/HeroCanvas'))
void HeroCanvas

export default function App() {
  return (
    <SkillSwapProvider>
      <BrowserRouter>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/app" element={<DashboardLayout />}>
              <Route index element={<Overview />} />
              <Route path="marketplace" element={<Marketplace />} />
              <Route path="wallet" element={<Wallet />} />
              <Route path="sessions" element={<Sessions />} />
              <Route path="mentor" element={<MentorDesk />} />
              <Route path="leaderboard" element={<Leaderboard />} />
              <Route path="matches" element={<Matches />} />
              <Route path="messages" element={<Messages />} />
              <Route path="profile" element={<Profile />} />
              <Route path="progress" element={<Progress />} />
              <Route path="roadmaps" element={<Roadmaps />} />
              <Route path="community" element={<Community />} />
              <Route path="circles" element={<Circles />} />
              <Route path="groups" element={<Groups />} />
              <Route path="resources" element={<Resources />} />
              <Route path="events" element={<Events />} />
              <Route path="discover" element={<Discover />} />
              <Route path="session/:bookingId" element={<SessionWorkspace />} />
              <Route path="welcome/:memberId" element={<Welcome />} />
              <Route path="*" element={<Navigate to="/app" replace />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </SkillSwapProvider>
  )
}

function Welcome() {
  return (
    <div className="card mx-auto max-w-lg py-12 text-center">
      <p className="eyebrow justify-center">Welcome to SkillSwap</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-cream">You're in.</h1>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-mist">
        Your profile is live with 10 starter credits. Explore the marketplace, find your first match, and start swapping skills.
      </p>
      <a href="/app" className="btn-gold mt-6 inline-flex">Enter Dashboard →</a>
    </div>
  )
}
