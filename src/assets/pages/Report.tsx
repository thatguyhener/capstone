import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import './Report.css';

interface ReportProps {
  onLogout: () => void;
  loggedInUsername: string;
  loggedInRole?: 'Admin' | 'Registrar';
  canAccessBackup?: boolean;
}

interface ReportFormData {
  subject: string;
  message: string;
  attachmentName: string;
}

export default function Report({ onLogout, loggedInUsername, loggedInRole = 'Admin', canAccessBackup = true }: ReportProps) {
  const displayName = loggedInUsername.trim() || 'Administrator';
  const userInitials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((namePart) => namePart[0].toUpperCase())
    .join('');

  const [formData, setFormData] = useState<ReportFormData>({
    subject: '',
    message: '',
    attachmentName: '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFormData((prev) => ({
      ...prev,
      attachmentName: file ? file.name : '',
    }));
  };

  const handleClear = () => {
    setFormData({
      subject: '',
      message: '',
      attachmentName: '',
    });

    const fileInput = document.getElementById('report-file') as HTMLInputElement | null;
    if (fileInput) {
      fileInput.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.subject.trim() || !formData.message.trim()) {
      alert('Please fill in the subject and message fields.');
      return;
    }

    alert('Report submitted successfully.');

    handleClear();
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="user-avatar">{userInitials}</div>
          <div className="user-info">
            <h3>{displayName}</h3>
            <p>{loggedInRole === 'Registrar' ? 'Registrar' : 'Branch administrator'}</p>
            <p className="branch">Bacoor Branch</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          <ul>
            <li>
              <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>
                Dashboard
              </NavLink>
            </li>
            <li>
              <NavLink to="/students" className={({ isActive }) => (isActive ? 'active' : '')}>
                Students
              </NavLink>
            </li>
            <li>
              <NavLink to="/grades" className={({ isActive }) => (isActive ? 'active' : '')}>
                Grades
              </NavLink>
            </li>
            <li>
              <NavLink to="/enrollees" className={({ isActive }) => (isActive ? 'active' : '')}>
                Enrollees
              </NavLink>
            </li>
            <li>
              <NavLink to="/alumni" className={({ isActive }) => (isActive ? 'active' : '')}>
                Alumni
              </NavLink>
            </li>
            <li>
              <NavLink to="/archive" className={({ isActive }) => (isActive ? 'active' : '')}>
                Trash
              </NavLink>
            </li>
            <li>
              <NavLink to="/report" className={({ isActive }) => (isActive ? 'active' : '')}>
                Report
              </NavLink>
            </li>
            {canAccessBackup ? (
              <li>
                <NavLink to="/backup" className={({ isActive }) => (isActive ? 'active' : '')}>
                  Backup
                </NavLink>
              </li>
            ) : null}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={onLogout}>
            → LOGOUT
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="report-content">
        <header className="page-header">
          <h1>System Reports</h1>
          <p>Generate and view summary reports of school data.</p>
        </header>

        {/* Report Form */}
        <div className="report-form-card">
          <div className="report-form-header">
            <h3>Send Report</h3>
            <p>Prepare and send a report with optional file attachments.</p>
          </div>

          <form className="report-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="subject">Subject<span className="required">*</span></label>
              <input
                id="subject"
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Enter report subject"
              />
            </div>

            <div className="form-group">
              <label htmlFor="message">Message<span className="required">*</span></label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your report message here"
                rows={8}
              />
            </div>

            <div className="form-group">
              <label htmlFor="report-file">Attachments</label>

              <label htmlFor="report-file" className="file-upload-box">
                <span className="upload-icon">📎</span>
                <span className="upload-title">
                  {formData.attachmentName ? formData.attachmentName : 'Choose Files'}
                </span>
                <span className="upload-subtext">
                  Upload documents, spreadsheets, or images
                </span>
              </label>

              <input
                id="report-file"
                type="file"
                className="file-input"
                onChange={handleFileChange}
              />
            </div>

            <div className="report-form-actions">
              <button type="submit" className="send-btn">
                Send Report
              </button>
              <button type="button" className="clear-btn" onClick={handleClear}>
                Clear
              </button>
            </div>
          </form>
        </div>

      </main>
    </div>
  );
}