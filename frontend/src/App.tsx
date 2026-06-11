import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import LoginPage from './pages/LoginPage';
import MainLayout from './layouts/MainLayout';
import ApplicationList from './pages/ApplicationList';
import ApplicationDetail from './pages/ApplicationDetail';
import ApplicationCreate from './pages/ApplicationCreate';
import TigerList from './pages/TigerList';
import { useAuthStore } from './store/authStore';

function App() {
  const { isAuthenticated, loadFromStorage } = useAuthStore();

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  return (
    <Routes>
      <Route path="/login" element={
        isAuthenticated ? <Navigate to="/applications" replace /> : <LoginPage />
      } />
      
      <Route path="/" element={
        isAuthenticated ? <MainLayout /> : <Navigate to="/login" replace />
      }>
        <Route index element={<Navigate to="/applications" replace />} />
        <Route path="applications" element={<ApplicationList />} />
        <Route path="applications/create" element={<ApplicationCreate />} />
        <Route path="applications/:id" element={<ApplicationDetail />} />
        <Route path="tigers" element={<TigerList />} />
      </Route>
      
      <Route path="*" element={<Navigate to="/applications" replace />} />
    </Routes>
  );
}

export default App;
