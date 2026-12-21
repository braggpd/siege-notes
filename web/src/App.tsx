import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import CastlesPage from './pages/CastlesPage'
import ChangelogPage from './pages/ChangelogPage'
import CommandersPage from './pages/CommandersPage'
import EconomyPage from './pages/EconomyPage'
import FactionsPage from './pages/FactionsPage'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import ReforgingPage from './pages/ReforgingPage'
import FollowingPage from './pages/FollowingPage'
import SiegesPage from './pages/SiegesPage'
import SourcesPage from './pages/SourcesPage'
import StreamersPage from './pages/StreamersPage'

// Routes match the page list in site.ts. Add a page in both places.
export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/factions" element={<FactionsPage />} />
        <Route path="/castles" element={<CastlesPage />} />
        <Route path="/reforging" element={<ReforgingPage />} />
        <Route path="/commanders" element={<CommandersPage />} />
        <Route path="/sieges" element={<SiegesPage />} />
        <Route path="/streamers" element={<StreamersPage />} />
        <Route path="/following" element={<FollowingPage />} />
        <Route path="/economy" element={<EconomyPage />} />
        <Route path="/sources" element={<SourcesPage />} />
        <Route path="/changelog" element={<ChangelogPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  )
}
