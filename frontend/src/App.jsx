import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './store.jsx';
import Layout from './components/Layout.jsx';
import Board from './pages/Board.jsx';
import Tickets from './pages/Tickets.jsx';
import Reports from './pages/Reports.jsx';
import Team from './pages/Team.jsx';
import Settings from './pages/Settings.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Layout>
          <Routes>
            <Route path="/"         element={<Navigate to="/board" replace />} />
            <Route path="/board"    element={<Board />} />
            <Route path="/tickets"  element={<Tickets />} />
            <Route path="/reports"  element={<Reports />} />
            <Route path="/team"     element={<Team />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </Layout>
      </AppProvider>
    </BrowserRouter>
  );
}
