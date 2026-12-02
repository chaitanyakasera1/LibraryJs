import { Navigate, Route, Routes } from 'react-router-dom';
import { getCurrentUser } from './lib/auth.js';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Reader from './pages/Reader.jsx';

function RequireUser({ children }) {
  return getCurrentUser() ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/" element={<RequireUser><Dashboard /></RequireUser>} />
      <Route path="/read/:id" element={<RequireUser><Reader /></RequireUser>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
