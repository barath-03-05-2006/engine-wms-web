import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Shell from './components/Shell.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import GridPage from './pages/GridPage.jsx';
import Placement from './pages/Placement.jsx';
import Retrieval from './pages/Retrieval.jsx';
import Inventory from './pages/Inventory.jsx';
import Logs from './pages/Logs.jsx';
import ForkLifter from './pages/ForkLifter.jsx';
import Users from './pages/Users.jsx';

function Protected({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function Only({ supervisor, admin, children }) {
  const { user, isSupervisor } = useAuth();
  if (admin && user.role !== 'ADMIN') return <Navigate to="/" replace />;
  if (supervisor && !isSupervisor) return <Navigate to="/" replace />;
  return children;
}

function Home() {
  const { isSupervisor } = useAuth();
  return <Navigate to={isSupervisor ? '/grid' : '/delivery-list'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Protected><Shell /></Protected>}>
        <Route index element={<Home />} />
        <Route path="grid" element={<GridPage />} />
        <Route path="delivery-list" element={<ForkLifter />} />
        <Route path="logs" element={<Logs />} />
        <Route path="dashboard" element={<Only supervisor><Dashboard /></Only>} />
        <Route path="placement" element={<Only supervisor><Placement /></Only>} />
        <Route path="retrieval" element={<Only supervisor><Retrieval /></Only>} />
        <Route path="inventory" element={<Only supervisor><Inventory /></Only>} />
        <Route path="users" element={<Only admin><Users /></Only>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
