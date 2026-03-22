import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import './Dashboard.css';

interface ProgramData {
  name: string;
  value: number;
}

const programData: ProgramData[] = [
  { name: 'STEM', value: 85 },
  { name: 'ICT', value: 62 },
  { name: 'ABM', value: 48 },
  { name: 'HUMSS', value: 35 },
  { name: 'BS Entrepreneurship', value: 20 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

// Updated Interface: Only requires onLogout now that Routing handles the rest
interface DashboardProps {
  onLogout: () => void;
}

export default function Dashboard({ onLogout }: DashboardProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Calculate total for percentage display
  const total = programData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className={`sidebar ${isMenuOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="user-avatar">LG</div>
          <div className="user-info">
            <h3>Liza Mae Guyo</h3>
            <p>Branch administrator</p>
            <p className="branch">Bacoor Branch</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          <ul>
            {/* NavLink automatically handles the "active" class based on the URL */}
            <li>
              <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'active' : ''}>
                Dashboard
              </NavLink>
            </li>
            <li>
              <NavLink to="/students" className={({ isActive }) => isActive ? 'active' : ''}>
                Students
              </NavLink>
            </li>
            <li>
              <NavLink to="/enrollees" className={({ isActive }) => isActive ? 'active' : ''}>
                Enrollees
              </NavLink>
            </li>
            <li>
              <NavLink to="/alumni" className={({ isActive }) => isActive ? 'active' : ''}>
                Alumni
              </NavLink>
            </li>
            <li>
              <NavLink to="/report" className={({ isActive }) => isActive ? 'active' : ''}>
                Report
              </NavLink>
            </li>
            <li>
              <NavLink to="/backup" className={({ isActive }) => isActive ? 'active' : ''}>
                Backup
              </NavLink>
            </li>
             <li>
              <NavLink to="/grades" className={({ isActive }) => isActive ? 'active' : ''}>
                Grades
              </NavLink>
            </li>
            
          </ul>
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={onLogout}>
            → LOGOUT
          </button>
        </div>
      </aside>

      {/* Mobile menu toggle */}
      <button
        className="menu-toggle"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
      >
        {isMenuOpen ? '✕' : '☰'}
      </button>

      {/* Main content */}
      <main className="dashboard-content">
        <header className="dashboard-header">
          <h1>Dashboard</h1>
          <p>Asian Institute of Computer Studies - Bacoor Branch</p>
        </header>

        {/* Stats cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon gray">👥</div>
            <div className="stat-info">
              <h4>Total Students</h4>
              <p className="stat-number">250</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">📄</div>
            <div className="stat-info">
              <h4>Complete Requirements</h4>
              <p className="stat-number">150</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon red">📄</div>
            <div className="stat-info">
              <h4>Incomplete Requirements</h4>
              <p className="stat-number">20</p>
            </div>
          </div>
        </div>

        {/* Charts & Details */}
        <div className="content-grid">
          <div className="card pie-card">
            <h3>Student Distribution by Program</h3>
            <div className="pie-container">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={programData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={110}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, value }) => {
                      const percent = Math.round((value / total) * 100);
                      return `${name} ${percent}%`;
                    }}
                  >
                    {programData.map((_entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card details-card">
            <h3>Program Details</h3>
            <div className="program-section">
              <h4>Senior High School</h4>
              <ul>
                <li><span className="dot blue"></span> STEM — 85 Students</li>
                <li><span className="dot green"></span> ICT — 62 Students</li>
                <li><span className="dot yellow"></span> ABM — 48 Students</li>
                <li><span className="dot orange"></span> HUMSS — 35 Students</li>
              </ul>
            </div>
            <div className="program-section">
              <h4>College</h4>
              <ul>
                <li><span className="dot purple"></span> BS Entrepreneurship — 20 Students</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}