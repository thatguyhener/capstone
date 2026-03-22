import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import './Grades.css';

interface GradesProps {
  onLogout: () => void;
}

interface PreviewGradeRow {
  studentId: string;
  fullName: string;
  subject: string;
  grade: string;
  unit: string;
  quarter: string;
  status: 'Valid' | 'Error';
}

interface UploadHistoryItem {
  fileName: string;
  dateUpload: string;
  records: number;
  errors: number;
  status: 'Completed' | 'Pending' | 'Failed';
}

export default function Grades({ onLogout }: GradesProps) {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState('No file chosen');

  const previewRows: PreviewGradeRow[] = [
    {
      studentId: '20206678',
      fullName: 'Kenneth Lyle D. Sohot',
      subject: 'Programming 1',
      grade: '91',
      unit: '3',
      quarter: '1st Quarter',
      status: 'Valid',
    },
    {
      studentId: '20206448',
      fullName: 'Neil John Y. Velasco',
      subject: 'Database Systems',
      grade: '89',
      unit: '3',
      quarter: '1st Quarter',
      status: 'Valid',
    },
    {
      studentId: '20206888',
      fullName: 'Hener Verdida',
      subject: 'Networking',
      grade: 'N/A',
      unit: '3',
      quarter: '1st Quarter',
      status: 'Error',
    },
    {
      studentId: '20206023',
      fullName: 'Queenie Mier L. Senantes',
      subject: 'Web Development',
      grade: '95',
      unit: '3',
      quarter: '1st Quarter',
      status: 'Valid',
    },
    {
      studentId: '20206024',
      fullName: 'Janelle B. Cruz',
      subject: 'Mathematics',
      grade: '',
      unit: '3',
      quarter: '1st Quarter',
      status: 'Error',
    },
    {
      studentId: '20206025',
      fullName: 'Mark Joseph P. Ramos',
      subject: 'Computer Fundamentals',
      grade: '88',
      unit: '3',
      quarter: '1st Quarter',
      status: 'Error',
    },
  ];

  const uploadHistory: UploadHistoryItem[] = [
    {
      fileName: 'ICTBDA_1st_quarter_grades',
      dateUpload: 'January 29, 2026, 2:30 PM',
      records: 35,
      errors: 1,
      status: 'Completed',
    },
    {
      fileName: 'ICTBDA_1st_quarter_grades',
      dateUpload: 'January 28, 2026, 10:00 AM',
      records: 32,
      errors: 2,
      status: 'Completed',
    },
    {
      fileName: 'ICTBDA_1st_quarter_grades',
      dateUpload: 'January 27, 2026, 10:00 AM',
      records: 43,
      errors: 0,
      status: 'Completed',
    },
    {
      fileName: 'ICTBDA_1st_quarter_grades',
      dateUpload: 'January 26, 2026, 10:00 AM',
      records: 23,
      errors: 0,
      status: 'Completed',
    },
  ];

  const uploadedRecords = previewRows.filter((row) => row.status === 'Valid').length;
  const errorRecords = previewRows.filter((row) => row.status === 'Error').length;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setSelectedFileName(file ? file.name : 'No file chosen');
  };

  const handleDownloadTemplate = () => {
    alert('Excel template download started.');
  };

  const handleUploadGrades = () => {
    alert('Grades uploaded successfully.');
  };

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
            <li className={location.pathname === '/grades' ? 'active' : ''}>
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

      {/* Mobile toggle */}
      <button
        className="menu-toggle"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
      >
        {isMenuOpen ? '✕' : '☰'}
      </button>

      {/* Main content */}
      <main className="grades-content">
        <header className="page-header">
          <h1>Grades Management</h1>
          <p>Upload Excel files with student grades to update student portals</p>
        </header>

        <div className="grades-top-grid">
          {/* Upload card */}
          <div className="upload-card">
            <div className="card-title-row">
              <h3>Upload Grade File</h3>
            </div>

            <p className="upload-label">Select Excel file (.xlsx, .xls)</p>

            <div className="file-picker-row">
              <label htmlFor="grade-file" className="choose-file-btn">
                Choose File
              </label>
              <input
                id="grade-file"
                type="file"
                accept=".xlsx,.xls"
                className="hidden-file-input"
                onChange={handleFileChange}
              />
              <span className="selected-file-name">{selectedFileName}</span>
            </div>

            <div className="upload-note">
              Note: Uploaded grades will be immediately visible to students in their portal.
              Please review the preview before confirming.
            </div>

            <div className="upload-actions">
              <button className="upload-btn" onClick={handleUploadGrades}>
                Upload Grades
              </button>
            </div>
          </div>

          {/* Template card */}
          <div className="template-card">
            <div className="card-title-row">
              <h3>Excel Template</h3>
            </div>

            <p className="template-description">
              Download the Excel template with the correct format for uploading grades. The template includes:
            </p>

            <ul className="template-list">
              <li>Pre-formatted columns for all required fields</li>
              <li>Sample data to guide your entries</li>
              <li>Data validation for grade formats</li>
            </ul>

            <button className="template-btn" onClick={handleDownloadTemplate}>
              Download Template
            </button>
          </div>
        </div>

        {/* Preview section */}
        <div className="preview-card">
          <div className="preview-header">
            <div>
              <h3>ICTBDA_1st_quarter_grades</h3>
              <p>Review the grades before uploading to student portals</p>
            </div>
          </div>

          <div className="preview-summary">
            <div className="summary-item success">
              <span className="summary-icon">✔</span>
              <div>
                <strong>Uploaded Records</strong>
                <p>{uploadedRecords}</p>
              </div>
            </div>

            <div className="summary-item error">
              <span className="summary-icon">!</span>
              <div>
                <strong>Error</strong>
                <p>{errorRecords}</p>
              </div>
            </div>
          </div>

          <div className="table-container">
            <table className="grades-table">
              <thead>
                <tr>
                  <th>STUDENT_ID</th>
                  <th>FULL NAME</th>
                  <th>SUBJECT</th>
                  <th>GRADE</th>
                  <th>UNIT</th>
                  <th>QUARTER/SEMESTER</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {previewRows.map((row, index) => (
                  <tr key={index}>
                    <td>{row.studentId}</td>
                    <td>{row.fullName}</td>
                    <td>{row.subject}</td>
                    <td>{row.grade || '—'}</td>
                    <td>{row.unit}</td>
                    <td>{row.quarter}</td>
                    <td>
                      <span className={`grade-status-badge ${row.status.toLowerCase()}`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upload history */}
        <div className="history-card">
          <div className="history-header">
            <h3>Upload History</h3>
          </div>

          <div className="table-container">
            <table className="history-table">
              <thead>
                <tr>
                  <th>File Name</th>
                  <th>Date Upload</th>
                  <th>Records</th>
                  <th>Errors</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {uploadHistory.map((item, index) => (
                  <tr key={index}>
                    <td>{item.fileName}</td>
                    <td>{item.dateUpload}</td>
                    <td>{item.records}</td>
                    <td className={item.errors > 0 ? 'error-count' : 'ok-count'}>{item.errors}</td>
                    <td>
                      <span className={`upload-status-badge ${item.status.toLowerCase()}`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}