import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './assets/components/LoginPage';
import Dashboard from './assets/pages/Dashboard';
import Students from './assets/pages/Students';
import Enrollees from './assets/pages/Enrollees';
import Alumni from './assets/pages/Alumni';
import Report from './assets/pages/Report';
import Backup from './assets/pages/Backup';
import Grades from './assets/pages/Grades';
import Archive from './assets/pages/Archive';

const AUTH_USER_KEY = 'aics-logged-in-user';
const AUTH_ROLE_KEY = 'aics-logged-in-role';

function App() {
  const [loggedInUsername, setLoggedInUsername] = useState(() => {
    return localStorage.getItem(AUTH_USER_KEY) ?? '';
  });
  const [loggedInRole, setLoggedInRole] = useState(() => {
    return localStorage.getItem(AUTH_ROLE_KEY) ?? 'Admin';
  });
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return Boolean(localStorage.getItem(AUTH_USER_KEY));
  });

  const canAccessBackup = loggedInRole !== 'Registrar';

  const handleLoginSuccess = (username: string, role: 'Admin' | 'Registrar') => {
    setLoggedInUsername(username);
    setLoggedInRole(role);
    setIsLoggedIn(true);
    localStorage.setItem(AUTH_USER_KEY, username);
    localStorage.setItem(AUTH_ROLE_KEY, role);
  };

  const handleLogout = () => {
    setLoggedInUsername('');
    setLoggedInRole('Admin');
    setIsLoggedIn(false);
    localStorage.removeItem(AUTH_USER_KEY);
    localStorage.removeItem(AUTH_ROLE_KEY);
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
          element={<Navigate to="/" replace />}
        />

        {/* Protected routes */}
        <Route
          path="/dashboard"
          element={
            isLoggedIn ? (
              <Dashboard onLogout={handleLogout} loggedInUsername={loggedInUsername} loggedInRole={loggedInRole as 'Admin' | 'Registrar'} canAccessBackup={canAccessBackup} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/students"
          element={
            isLoggedIn ? (
              <Students onLogout={handleLogout} loggedInUsername={loggedInUsername} loggedInRole={loggedInRole as 'Admin' | 'Registrar'} canAccessBackup={canAccessBackup} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/enrollees"
          element={
            isLoggedIn ? (
              <Enrollees onLogout={handleLogout} loggedInUsername={loggedInUsername} loggedInRole={loggedInRole as 'Admin' | 'Registrar'} canAccessBackup={canAccessBackup} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/alumni"
          element={
            isLoggedIn ? (
              <Alumni onLogout={handleLogout} loggedInUsername={loggedInUsername} loggedInRole={loggedInRole as 'Admin' | 'Registrar'} canAccessBackup={canAccessBackup} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/report"
          element={
            isLoggedIn ? (
              <Report onLogout={handleLogout} loggedInUsername={loggedInUsername} loggedInRole={loggedInRole as 'Admin' | 'Registrar'} canAccessBackup={canAccessBackup} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/backup"
          element={
            isLoggedIn ? (
              canAccessBackup ? (
                <Backup onLogout={handleLogout} loggedInUsername={loggedInUsername} />
              ) : (
                <Navigate to="/dashboard" replace />
              )
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/grades"
          element={
            isLoggedIn ? (
              <Grades onLogout={handleLogout} loggedInUsername={loggedInUsername} loggedInRole={loggedInRole as 'Admin' | 'Registrar'} canAccessBackup={canAccessBackup} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/archive"
          element={
            isLoggedIn ? (
              <Archive onLogout={handleLogout} loggedInUsername={loggedInUsername} loggedInRole={loggedInRole as 'Admin' | 'Registrar'} canAccessBackup={canAccessBackup} />
            ) : (
              <Navigate to="/" replace />
            )
          }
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