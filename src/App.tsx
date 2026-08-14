import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AppProvider } from './context/AppContext';
import { AthleteFormPage } from './pages/AthleteFormPage';
import { AthletesPage } from './pages/AthletesPage';
import { HomePage } from './pages/HomePage';
import { LiveTimerPage } from './pages/LiveTimerPage';
import { ManualEntryPage } from './pages/ManualEntryPage';
import { ProgressPage } from './pages/ProgressPage';
import { SessionDetailPage } from './pages/SessionDetailPage';
import { SkillsPage } from './pages/SkillsPage';
import { RewardsPage } from './pages/RewardsPage';
import { SettingsPage } from './pages/SettingsPage';
import { AgilityHubPage } from './pages/AgilityHubPage';
import { AgilityLivePage } from './pages/AgilityLivePage';
import { AgilityManualPage } from './pages/AgilityManualPage';
import { EnduranceHubPage } from './pages/EnduranceHubPage';
import { EnduranceLivePage } from './pages/EnduranceLivePage';
import { EnduranceManualPage } from './pages/EnduranceManualPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { SprintHubPage } from './pages/SprintHubPage';
import { WarmupPage } from './pages/WarmupPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="athletes">
              <Route index element={<AthletesPage />} />
              <Route path="add" element={<AthleteFormPage />} />
              <Route path="new" element={<AthleteFormPage />} />
              <Route path=":id" element={<AthleteFormPage />} />
            </Route>
            <Route path="sprint" element={<SprintHubPage />} />
            <Route path="sprint/warmup" element={<WarmupPage />} />
            <Route path="sprint/live" element={<LiveTimerPage />} />
            <Route path="sprint/manual" element={<ManualEntryPage />} />
            <Route path="agility" element={<AgilityHubPage />} />
            <Route path="agility/live" element={<AgilityLivePage />} />
            <Route path="agility/manual" element={<AgilityManualPage />} />
            <Route path="endurance" element={<EnduranceHubPage />} />
            <Route path="endurance/live" element={<EnduranceLivePage />} />
            <Route path="endurance/manual" element={<EnduranceManualPage />} />
            <Route path="skills" element={<SkillsPage />} />
            <Route path="leaderboard" element={<LeaderboardPage />} />
            <Route path="progress" element={<ProgressPage />} />
            <Route path="progress/:sessionId" element={<SessionDetailPage />} />
            <Route path="rewards" element={<RewardsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
