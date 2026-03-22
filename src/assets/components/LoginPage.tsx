import { useState } from 'react';
import type { SubmitEvent } from 'react';
import { Link } from 'react-router-dom';
import './LoginPage.css';
import aicsLogo from '../../assets/aics-logo.png';

interface LoginPageProps {
  onLoginSuccess: (username: string) => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Frontend-only temporary login
    if (username === 'admin' && password === 'aics123') {
      onLoginSuccess(username);
    } else {
      alert('Invalid credentials. Hint: admin / aics123');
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

        <div className="forgot-password">
          <a href="#" onClick={(e) => e.preventDefault()}>
            Forgot your password?
          </a>
        </div>

        <button type="submit" className="login-btn">
          Login
        </button>

        <p className="register-link">
          Don&apos;t have an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
}