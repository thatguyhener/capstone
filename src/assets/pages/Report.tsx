import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import './Report.css';

interface ReportProps {
  onLogout: () => void;
}

interface ReportFormData {
  subject: string;
  message: string;
  attachmentName: string;
}

export default function Report({ onLogout }: ReportProps) {
  const summary = [
    { label: 'Total Enrollees', value: 250, color: 'blue' },
    { label: 'SHS Students', value: 230, color: 'green' },
    { label: 'College Students', value: 20, color: 'purple' },
    { label: 'Pending Requirements', value: 100, color: 'orange' },
  ];

  const recentActivity = [
    { date: '2026-03-10', description: 'New SHS Enrollees (STEM)', category: 'Enrollment', count: 15 },
    { date: '2026-03-09', description: 'Requirement Completion (ICT)', category: 'Records', count: 8 },
    { date: '2026-03-08', description: 'College Transfer (BSE)', category: 'Enrollment', count: 5 },
  ];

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
          <div className="user-avatar">LG</div>
          <div className="user-info">
            <h3>Liza Mae Guyo</h3>
            <p>Branch administrator</p>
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
              <NavLink to="/report" className={({ isActive }) => (isActive ? 'active' : '')}>
                Report
              </NavLink>
            </li>
            <li>
              <NavLink to="/backup" className={({ isActive }) => (isActive ? 'active' : '')}>
                Backup
              </NavLink>
            </li>
            <li>
              <NavLink to="/grades" className={({ isActive }) => (isActive ? 'active' : '')}>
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

      {/* Main content */}
      <main className="report-content">
        <header className="page-header">
          <h1>System Reports</h1>
          <p>Generate and view summary reports of school data.</p>
        </header>

        {/* Summary Cards */}
        <div className="report-stats-grid">
          {summary.map((stat, index) => (
            <div key={index} className={`stat-card ${stat.color}`}>
              <div className="stat-label">{stat.label}</div>
              <div className="stat-value">{stat.value}</div>
            </div>
          ))}
        </div>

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

        {/* Recent Activity Table */}
        <div className="table-container">
          <div className="report-table-header">
            <h3>Recent Enrollment Activity</h3>
            <button className="print-btn" onClick={() => window.print()}>
              Print Report
            </button>
          </div>

          <table className="report-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Total Count</th>
              </tr>
            </thead>
            <tbody>
              {recentActivity.map((item, index) => (
                <tr key={index}>
                  <td>{item.date}</td>
                  <td>{item.description}</td>
                  <td>{item.category}</td>
                  <td>{item.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}