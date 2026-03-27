import { useState } from 'react';
import type { SubmitEvent } from 'react';
import './LoginPage.css';
import aicsLogo from '../../assets/aics-logo.png';

interface LoginPageProps {
  onLoginSuccess: (displayName: string, role: 'Admin' | 'Registrar') => void;
}

const API_BASE = 'http://localhost:8000/api';

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE}/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok && data.message === 'Login successful') {
        onLoginSuccess(data.display_name || data.username, data.role === 'Registrar' ? 'Registrar' : 'Admin');
      } else {
        setError(data.message || 'Login failed. Please try again.');
      }
    } catch (err) {
      setError('Cannot connect to server. Ensure backend is running on http://localhost:8000');
      console.error('Login error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-bg">
      <form className="login-card" onSubmit={handleSubmit}>
        <img
          src={aicsLogo}
          alt="AICS Logo"
          className="login-logo"
        />

        <div className="field-group">
          <label htmlFor="username">Username:</label>
          <input
            id="username"
            type="text"
            placeholder="Enter Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoFocus
          />
        </div>

        <div className="field-group">
          <label htmlFor="password">Password:</label>
          <input
            id="password"
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && <div className="error-message" style={{ color: '#d32f2f', marginBottom: '10px', textAlign: 'center' }}>{error}</div>}

        <div className="forgot-password">
          <a href="#" onClick={(e) => e.preventDefault()}>
            Forgot your password?
          </a>
        </div>

        <button type="submit" className="login-btn" disabled={isLoading}>
          {isLoading ? 'Logging in...' : 'Login'}
        </button>

        <p className="register-link">
          Need access? Coordinate with the admin to create your account.
        </p>
      </form>
    </div>
  );
}