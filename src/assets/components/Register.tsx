import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';
import aicsLogo from '../../assets/aics-logo.png';

export default function Register() {
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  if (password !== confirmPassword) {
    alert('Passwords do not match');
    return;
  }

  try {
    const response = await fetch('http://127.0.0.1:8000/api/register/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username,
        password,
        confirm_password: confirmPassword,
      }),
    });

    const data = await response.json();
    console.log('Response status:', response.status);
    console.log('Response data:', data);

    if (!response.ok) {
      alert(data.message || JSON.stringify(data));
      return;
    }

    alert('Account created successfully!');
    navigate('/');
  } catch (error) {
    console.error('Register error:', error);
    alert('Failed to connect to server');
  }
};

  return (
    <div className="login-bg">
      <form className="login-card" onSubmit={handleSubmit}>
        <img src={aicsLogo} alt="AICS Logo" className="login-logo" />

        <h2 style={{ textAlign: 'center', marginBottom: '16px' }}>
          Create Account
        </h2>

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

        <div className="field-group">
          <label htmlFor="confirmPassword">Confirm Password:</label>
          <input
            id="confirmPassword"
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="login-btn">
          Register
        </button>

        <p className="register-link">
          Already have an account?{' '}
          <span
            onClick={() => navigate('/')}
            style={{ color: '#2563eb', cursor: 'pointer', fontWeight: 600 }}
          >
            Login
          </span>
        </p>
      </form>
    </div>
  );
}