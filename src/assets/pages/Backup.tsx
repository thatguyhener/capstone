import { useMemo, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import './Backup.css';

interface BackupProps {
  onLogout: () => void;
  loggedInUsername: string;
}

interface BackupItem {
  id: string;
  name: string;
  date: string;
  size: string;
  type: 'Manual' | 'Automated';
  createdBy: string;
  status: 'Success' | 'Failed' | 'In Progress';
}

export default function Backup({ onLogout, loggedInUsername }: BackupProps) {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const displayName = loggedInUsername.trim() || 'Administrator';
  const userInitials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((namePart) => namePart[0].toUpperCase())
    .join('');

  const [autoBackupEnabled, setAutoBackupEnabled] = useState(true);
  const [backupTime, setBackupTime] = useState('10:00');
  const [retentionDays, setRetentionDays] = useState('30');

  const [backups, setBackups] = useState<BackupItem[]>([
    {
      id: 'BK-20260315-001',
      name: 'Backup_2026-03-15_08-45',
      date: 'March 15, 2026 08:45 AM',
      size: '1.2 GB',
      type: 'Manual',
      createdBy: 'Liza Mae Guyo',
      status: 'Success',
    },
    {
      id: 'BK-20260314-002',
      name: 'Backup_2026-03-14_23-30',
      date: 'March 14, 2026 11:30 PM',
      size: '980 MB',
      type: 'Automated',
      createdBy: 'System (Auto)',
      status: 'Success',
    },
    {
      id: 'BK-20260313-003',
      name: 'Backup_2026-03-13_21-15',
      date: 'March 13, 2026 09:15 PM',
      size: '1.1 GB',
      type: 'Manual',
      createdBy: 'Liza Mae Guyo',
      status: 'Success',
    },
  ]);

  const lastBackup = useMemo(() => {
    return backups.length > 0 ? backups[0] : null;
  }, [backups]);

  const handleCreateBackup = () => {
    const date = new Date();

    const newBackup: BackupItem = {
      id: `BK-${date.toISOString().slice(0, 10).replace(/-/g, '')}-${String(
        backups.length + 1
      ).padStart(3, '0')}`,
      name: `Backup_${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
        date.getDate()
      ).padStart(2, '0')}_${String(date.getHours()).padStart(2, '0')}-${String(
        date.getMinutes()
      ).padStart(2, '0')}`,
      date: date.toLocaleString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }),
      size: `${(Math.random() * 0.5 + 0.8).toFixed(1)} GB`,
      type: 'Manual',
      createdBy: 'Liza Mae Guyo',
      status: 'Success',
    };

    setBackups((prev) => [newBackup, ...prev]);
    alert('Backup created successfully!');
  };

  const handleSaveSettings = () => {
    alert('Backup settings saved successfully!');
  };

  const handleRestore = (backupName: string) => {
    alert(`Restore started for ${backupName}`);
  };

  const handleDownload = (backupName: string) => {
    alert(`Download started for ${backupName}`);
  };

  const handleDelete = (backupId: string) => {
    const confirmed = window.confirm('Are you sure you want to delete this backup?');
    if (!confirmed) return;

    setBackups((prev) => prev.filter((backup) => backup.id !== backupId));
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className={`sidebar ${isMenuOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="user-avatar">{userInitials}</div>
          <div className="user-info">
            <h3>{displayName}</h3>
            <p>Branch administrator</p>
            <p className="branch">Bacoor Branch</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          <ul>
            <li className={location.pathname === '/dashboard' ? 'active' : ''}>
              <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>
                Dashboard
              </NavLink>
            </li>
            <li className={location.pathname === '/students' ? 'active' : ''}>
              <NavLink to="/students" className={({ isActive }) => (isActive ? 'active' : '')}>
                Students
              </NavLink>
            </li>
            <li className={location.pathname === '/grades' ? 'active' : ''}>
              <NavLink to="/grades" className={({ isActive }) => (isActive ? 'active' : '')}>
                Grades
              </NavLink>
            </li>
            <li className={location.pathname === '/enrollees' ? 'active' : ''}>
              <NavLink to="/enrollees" className={({ isActive }) => (isActive ? 'active' : '')}>
                Enrollees
              </NavLink>
            </li>
            <li className={location.pathname === '/alumni' ? 'active' : ''}>
              <NavLink to="/alumni" className={({ isActive }) => (isActive ? 'active' : '')}>
                Alumni
              </NavLink>
            </li>
            <li className={location.pathname === '/archive' ? 'active' : ''}>
              <NavLink to="/archive" className={({ isActive }) => (isActive ? 'active' : '')}>
                Trash
              </NavLink>
            </li>
            <li className={location.pathname === '/report' ? 'active' : ''}>
              <NavLink to="/report" className={({ isActive }) => (isActive ? 'active' : '')}>
                Report
              </NavLink>
            </li>
            <li className={location.pathname === '/backup' ? 'active' : ''}>
              <NavLink to="/backup" className={({ isActive }) => (isActive ? 'active' : '')}>
                Backup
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

      {/* Mobile toggle */}
      <button
        className="menu-toggle"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
      >
        {isMenuOpen ? '✕' : '☰'}
      </button>

      {/* Main content */}
      <main className="backup-content">
        <header className="page-header">
          <h1>Backup Management</h1>
          <p>Create, restore, and manage student data backups</p>
        </header>

        {/* Top backup management section */}
        <div className="backup-top-grid">
          <div className="settings-card">
            <div className="settings-header">
              <h3>Automated Backup Settings</h3>
            </div>

            <div className="toggle-row">
              <div>
                <h4>Enable Automated Backup</h4>
                <p>Automatically create backups on a daily schedule</p>
              </div>

              <button
                type="button"
                className={`toggle-switch ${autoBackupEnabled ? 'enabled' : ''}`}
                onClick={() => setAutoBackupEnabled((prev) => !prev)}
                aria-label="Toggle automated backup"
              >
                <span className="toggle-knob"></span>
              </button>
            </div>

            <div className="settings-form">
              <div className="form-group">
                <label htmlFor="backup-time">Daily Backup Time</label>
                <input
                  id="backup-time"
                  type="time"
                  value={backupTime}
                  onChange={(e) => setBackupTime(e.target.value)}
                />
                <small>Time when automated backup will run</small>
              </div>

              <div className="form-group">
                <label htmlFor="retention-days">Backup Retention Period (Days)</label>
                <input
                  id="retention-days"
                  type="number"
                  min="1"
                  value={retentionDays}
                  onChange={(e) => setRetentionDays(e.target.value)}
                />
                <small>Backups older than this will be automatically deleted</small>
              </div>
            </div>

            <div className="settings-actions">
              <button className="save-settings-btn" onClick={handleSaveSettings}>
                Save Settings
              </button>
            </div>
          </div>

          <div className="backup-side-cards">
            <div className="summary-card last-backup-card">
              <div className="summary-icon green">🕒</div>
              <div>
                <h4>Last Backup</h4>
                <p>{lastBackup ? lastBackup.date : 'No backup available'}</p>
              </div>
            </div>

            <button className="summary-card create-backup-card" onClick={handleCreateBackup}>
              <div className="summary-icon blue">💾</div>
              <div className="summary-text">
                <h4>Create Backup</h4>
                <p>Create a manual backup of all student data</p>
              </div>
            </button>
          </div>
        </div>

        {/* Backup history */}
        <div className="table-container">
          <div className="backup-table-header">
            <h3>Backup History</h3>
          </div>

          <table className="backup-table">
            <thead>
              <tr>
                <th>Backup Name</th>
                <th>Date & Time</th>
                <th>Size</th>
                <th>Type</th>
                <th>Created By</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {backups.length > 0 ? (
                backups.map((backup) => (
                  <tr key={backup.id}>
                    <td>{backup.name}</td>
                    <td>{backup.date}</td>
                    <td>{backup.size}</td>
                    <td>
                      <span className={`type-badge ${backup.type.toLowerCase()}`}>
                        {backup.type}
                      </span>
                    </td>
                    <td>{backup.createdBy}</td>
                    <td>
                      <span className={`status-badge ${backup.status.toLowerCase().replace(/\s+/g, '-')}`}>
                        {backup.status}
                      </span>
                    </td>
                    <td>
                      <div className="action-group">
                        <button
                          className="action-btn restore"
                          onClick={() => handleRestore(backup.name)}
                        >
                          Restore
                        </button>
                        <button
                          className="action-btn download"
                          onClick={() => handleDownload(backup.name)}
                        >
                          Download
                        </button>
                        <button
                          className="action-btn delete"
                          onClick={() => handleDelete(backup.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="no-results">
                    No backups available yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}