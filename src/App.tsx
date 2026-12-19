import { HashRouter, MemoryRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { isEmbedded } from './services/cloudSync';
import HomePage from './pages/HomePage';
import ProfilePage from './pages/ProfilePage';
import LearningPage from './pages/LearningPage';
import SubjectsPage from './pages/SubjectsPage';
import LevelPage from './pages/LevelPage';
import ExercisePage from './pages/ExercisePage';
import RewardsPage from './pages/RewardsPage';
import ParentDashboard from './pages/ParentDashboard';
import NotFoundPage from './pages/NotFoundPage';
import StudioPage from './pages/StudioPage';
import { RequireProfile } from './components/navigation/RequireProfile';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { StorageWarning } from './components/common/StorageWarning';
import { UpdatePrompt } from './components/common/UpdatePrompt';

// HashRouter keeps every screen reachable on any static host and offline.
// Inside an embedding frame (e.g. a claude.ai artifact) the address bar is not ours, so routes live in memory.
const Router = isEmbedded() ? MemoryRouter : HashRouter;

export default function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/profiles" element={<ProfilePage />} />
          <Route path="/learn" element={<RequireProfile><SubjectsPage /></RequireProfile>} />
          <Route path="/learn/:subject" element={<RequireProfile><LearningPage /></RequireProfile>} />
          <Route path="/learn/:subject/:levelId" element={<RequireProfile><LevelPage /></RequireProfile>} />
          <Route path="/play/:subject/:levelId/:activityId" element={<RequireProfile><ExercisePage /></RequireProfile>} />
          <Route path="/level/:levelId" element={<OldLevel />} />
          <Route path="/studio" element={<RequireProfile><StudioPage /></RequireProfile>} />
          <Route path="/rewards" element={<RequireProfile><RewardsPage /></RequireProfile>} />
          <Route path="/parent" element={<ParentDashboard />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Router>
      <StorageWarning />
      {isEmbedded() ? null : <UpdatePrompt />}
    </ErrorBoundary>
  );
}

/** Links saved before reading and writing existed pointed at the number levels. */
function OldLevel() {
  const { levelId } = useParams();
  return <Navigate to={`/learn/numbers/${levelId ?? ''}`} replace />;
}
