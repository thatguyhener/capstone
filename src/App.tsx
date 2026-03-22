import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './assets/components/LoginPage';
import RegisterPage from './assets/components/Register';
import Dashboard from './assets/pages/Dashboard';
import Students from './assets/pages/Students';
import Enrollees from './assets/pages/Enrollees';
import Alumni from './assets/pages/Alumni';
import Report from './assets/pages/Report';
import Backup from './assets/pages/Backup';
import Grades from './assets/pages/Grades';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  return (
    <div className="app-wrapper">
      <Routes>
        {/* Public routes */}
        <Route
          path="/"
          element={
            isLoggedIn ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <LoginPage onLoginSuccess={handleLoginSuccess} />
            )
          }
        />

        <Route
          path="/register"
          element={
            isLoggedIn ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <RegisterPage />
            )
          }
        />

        {/* Protected routes */}
        <Route
          path="/dashboard"
          element={isLoggedIn ? <Dashboard onLogout={handleLogout} /> : <Navigate to="/" replace />}
        />
        <Route
          path="/students"
          element={isLoggedIn ? <Students onLogout={handleLogout} /> : <Navigate to="/" replace />}
        />
        <Route
          path="/enrollees"
          element={isLoggedIn ? <Enrollees onLogout={handleLogout} /> : <Navigate to="/" replace />}
        />
        <Route
          path="/alumni"
          element={isLoggedIn ? <Alumni onLogout={handleLogout} /> : <Navigate to="/" replace />}
        />
        <Route
          path="/report"
          element={isLoggedIn ? <Report onLogout={handleLogout} /> : <Navigate to="/" replace />}
        />
        <Route
          path="/backup"
          element={isLoggedIn ? <Backup onLogout={handleLogout} /> : <Navigate to="/" replace />}
        />
        <Route
          path="/grades"
          element={isLoggedIn ? <Grades onLogout={handleLogout} /> : <Navigate to="/" replace />}
        />

        {/* Catch-all */}
        <Route
          path="*"
          element={<Navigate to={isLoggedIn ? '/dashboard' : '/'} replace />}
        />
      </Routes>
    </div>
  );
}

export default App;