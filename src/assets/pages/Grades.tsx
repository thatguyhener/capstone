import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import * as XLSX from 'xlsx';
import './Grades.css';

interface GradesProps {
  onLogout: () => void;
  loggedInUsername: string;
  loggedInRole?: 'Admin' | 'Registrar';
  canAccessBackup?: boolean;
}

interface UploadHistoryItem {
  fileName: string;
  dateUpload: string;
  records: number;
  errors: number;
  status: 'Completed' | 'Pending' | 'Failed';
}

interface PreviewGradeRow {
  studentId: string;
  fullName: string;
  subject: string;
  grade: string;
  unit: string;
  quarter: string;
  status: 'Valid' | 'Error';
  errorReason: string;
}

const UPLOAD_HISTORY_STORAGE_KEY = 'aics-upload-history';

const DEFAULT_UPLOAD_HISTORY: UploadHistoryItem[] = [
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

export default function Grades({ onLogout, loggedInUsername, loggedInRole = 'Admin', canAccessBackup = true }: GradesProps) {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const displayName = loggedInUsername.trim() || 'Administrator';
  const userInitials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((namePart) => namePart[0].toUpperCase())
    .join('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFileName, setSelectedFileName] = useState('No file chosen');
  const [previewRows, setPreviewRows] = useState<PreviewGradeRow[]>([]);
  const [previewFileName, setPreviewFileName] = useState('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isReadyToUpload, setIsReadyToUpload] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [uploadHistory, setUploadHistory] = useState<UploadHistoryItem[]>(() => {
    const savedHistory = localStorage.getItem(UPLOAD_HISTORY_STORAGE_KEY);
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        if (Array.isArray(parsed)) {
          return parsed as UploadHistoryItem[];
        }
      } catch (error) {
        console.error('Failed to load upload history', error);
      }
    }

    return DEFAULT_UPLOAD_HISTORY;
  });

  useEffect(() => {
    localStorage.setItem(UPLOAD_HISTORY_STORAGE_KEY, JSON.stringify(uploadHistory));
  }, [uploadHistory]);

  const sortedUploadHistory = [...uploadHistory].sort((left, right) => {
    const leftValue = left.fileName.toLowerCase();
    const rightValue = right.fileName.toLowerCase();

    if (leftValue < rightValue) return sortDirection === 'asc' ? -1 : 1;
    if (leftValue > rightValue) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const toggleFileNameSort = () => {
    setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
  };

  const uploadedRecords = previewRows.filter((row) => row.status === 'Valid').length;
  const errorRecords = previewRows.filter((row) => row.status === 'Error').length;

  const normalizeHeader = (header: string) =>
    header
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');

  const findHeaderKey = (keys: string[], candidates: string[]) => {
    const normalizedCandidates = candidates.map((candidate) => normalizeHeader(candidate));
    return keys.find((key) => normalizedCandidates.includes(normalizeHeader(key)));
  };

  const parsePreviewRowsFromFile = async (file: File) => {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];

    if (!firstSheetName) {
      return [] as PreviewGradeRow[];
    }

    const worksheet = workbook.Sheets[firstSheetName];
    const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });

    if (rawRows.length === 0) {
      return [] as PreviewGradeRow[];
    }

    const keys = Object.keys(rawRows[0]);
    const studentIdKey = findHeaderKey(keys, ['STUDENT_ID', 'STUDENT ID', 'ID']);
    const fullNameKey = findHeaderKey(keys, ['FULL_NAME', 'FULL NAME', 'NAME']);
    const subjectKey = findHeaderKey(keys, ['SUBJECT']);
    const gradeKey = findHeaderKey(keys, ['GRADE']);
    const unitKey = findHeaderKey(keys, ['UNIT', 'UNITS']);
    const quarterKey = findHeaderKey(keys, ['QUARTER_SEMESTER', 'QUARTER/SEMESTER', 'QUARTER', 'SEMESTER']);

    const rows: PreviewGradeRow[] = rawRows.map((row) => {
      const studentId = String(studentIdKey ? row[studentIdKey] ?? '' : '').trim();
      const fullName = String(fullNameKey ? row[fullNameKey] ?? '' : '').trim();
      const subject = String(subjectKey ? row[subjectKey] ?? '' : '').trim();
      const grade = String(gradeKey ? row[gradeKey] ?? '' : '').trim();
      const unit = String(unitKey ? row[unitKey] ?? '' : '').trim();
      const quarter = String(quarterKey ? row[quarterKey] ?? '' : '').trim();

      const gradeNumber = Number(grade);
      const isGradeValid = grade !== '' && Number.isFinite(gradeNumber) && gradeNumber >= 0 && gradeNumber <= 100;
      const reasons: string[] = [];

      if (!studentId) reasons.push('Missing Student ID');
      if (!fullName) reasons.push('Missing Full Name');
      if (!subject) reasons.push('Missing Subject');
      if (!grade) reasons.push('Missing Grade');
      else if (!isGradeValid) reasons.push('Invalid Grade (must be 0-100)');
      if (!unit) reasons.push('Missing Unit');
      if (!quarter) reasons.push('Missing Quarter/Semester');

      const isValid = reasons.length === 0;

      return {
        studentId,
        fullName,
        subject,
        grade,
        unit,
        quarter,
        status: isValid ? 'Valid' : 'Error',
        errorReason: isValid ? '' : reasons.join(', '),
      };
    });

    return rows;
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setSelectedFile(file || null);
    setSelectedFileName(file ? file.name : 'No file chosen');
    setIsReadyToUpload(false);

    if (!file) {
      setPreviewRows([]);
      setPreviewFileName('');
      setIsPreviewModalOpen(false);
      return;
    }

    const normalizedName = file.name.replace(/\.[^/.]+$/, '');
    setPreviewFileName(normalizedName);

    try {
      const parsedRows = await parsePreviewRowsFromFile(file);
      setPreviewRows(parsedRows);
      setIsPreviewModalOpen(true);
    } catch (error) {
      console.error('Failed to parse selected Excel file', error);
      setPreviewRows([]);
      setIsPreviewModalOpen(false);
      alert('Unable to read this Excel file. Please check the format and try again.');
    }
  };

  const handleDownloadTemplate = async (templateType: 'College' | 'SHS') => {
    const typeParam = templateType.toLowerCase();

    try {
      const response = await fetch(`${API_BASE_URL}/api/templates/download/?type=${typeParam}`);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Failed to download ${templateType} template.`);
      }

      const blob = await response.blob();
      const objectUrl = window.URL.createObjectURL(blob);
      const downloadLink = document.createElement('a');

      const disposition = response.headers.get('content-disposition');
      const matchedFileName = disposition?.match(/filename=\"?([^\";]+)\"?/i)?.[1];
      const fallbackName = `${typeParam}-template.xlsx`;

      downloadLink.href = objectUrl;
      downloadLink.download = matchedFileName || fallbackName;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      window.URL.revokeObjectURL(objectUrl);
    } catch (error) {
      console.error('Template download failed', error);
      alert(`Unable to download ${templateType} template. Please make sure the backend is running and template exists.`);
    }
  };

  const handleUploadGrades = () => {
    if (!selectedFile) {
      alert('Please choose a grade file first.');
      return;
    }

    if (!isReadyToUpload) {
      alert('Please review the file first and click Proceed.');
      return;
    }

    const uploadedAt = new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());

    const normalizedName = selectedFile.name.replace(/\.[^/.]+$/, '');

    const newHistoryItem: UploadHistoryItem = {
      fileName: normalizedName,
      dateUpload: uploadedAt,
      records: uploadedRecords,
      errors: errorRecords,
      status: 'Completed',
    };

    setUploadHistory((prev) => [newHistoryItem, ...prev]);
    setSelectedFile(null);
    setSelectedFileName('No file chosen');
    setPreviewRows([]);
    setPreviewFileName('');
    setIsReadyToUpload(false);
    setIsPreviewModalOpen(false);
    alert('Grades uploaded successfully. Upload History has been updated.');
  };

  const handleClearSelectedFile = () => {
    setSelectedFile(null);
    setSelectedFileName('No file chosen');
    setPreviewRows([]);
    setPreviewFileName('');
    setIsPreviewModalOpen(false);
    setIsReadyToUpload(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleProceedFromPreview = () => {
    setIsReadyToUpload(true);
    setIsPreviewModalOpen(false);
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className={`sidebar ${isMenuOpen ? 'open' : ''}`}>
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
            {canAccessBackup ? (
              <li className={location.pathname === '/backup' ? 'active' : ''}>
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
                ref={fileInputRef}
              />
              <span className="selected-file-name">{selectedFileName}</span>
              {selectedFile ? (
                <button
                  type="button"
                  className="clear-selected-file-btn"
                  onClick={handleClearSelectedFile}
                  aria-label="Clear selected file"
                  title="Clear selected file"
                >
                  ×
                </button>
              ) : null}
            </div>

            <div className="upload-note">
              Note: Uploaded grades will be immediately visible to students in their portal.
              Please review the preview before confirming.
            </div>

            <div className="upload-actions">
              <button className="upload-btn" onClick={handleUploadGrades} disabled={!selectedFile || !isReadyToUpload}>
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

            <div className="template-actions">
              <button className="template-btn" onClick={() => handleDownloadTemplate('College')}>
                College Template
              </button>
              <button className="template-btn" onClick={() => handleDownloadTemplate('SHS')}>
                SHS Template
              </button>
            </div>
          </div>
        </div>

        {isPreviewModalOpen && selectedFile && (
          <div className="preview-modal-overlay">
            <div className="preview-modal">
              <div className="preview-modal-header">
                <h2>Review Grades File</h2>
                <button
                  type="button"
                  className="preview-modal-close"
                  onClick={handleClearSelectedFile}
                  aria-label="Close review"
                >
                  ×
                </button>
              </div>

              <div className="preview-card">
            <div className="preview-header">
              <div>
                <h3>{previewFileName || selectedFileName.replace(/\.[^/.]+$/, '')}</h3>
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
                    <th>ERROR REASON</th>
                  </tr>
                </thead>
                <tbody>
                  {previewRows.length > 0 ? (
                    previewRows.map((row, index) => (
                      <tr key={`${row.studentId}-${index}`}>
                        <td>{row.studentId || '—'}</td>
                        <td>{row.fullName || '—'}</td>
                        <td>{row.subject || '—'}</td>
                        <td>{row.grade || '—'}</td>
                        <td>{row.unit || '—'}</td>
                        <td>{row.quarter || '—'}</td>
                        <td>
                          <span className={`grade-status-badge ${row.status.toLowerCase()}`}>
                            {row.status}
                          </span>
                        </td>
                        <td>{row.status === 'Error' ? row.errorReason : '—'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="no-results">
                        No preview rows detected from this file.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

              <div className="preview-modal-actions">
                <button type="button" className="cancel-preview-btn" onClick={handleClearSelectedFile}>
                  Cancel
                </button>
                <button type="button" className="proceed-preview-btn" onClick={handleProceedFromPreview}>
                  Proceed
                </button>
              </div>
              </div>
            </div>
          </div>
        )}

        {/* Upload history */}
        <div className="history-card">
          <div className="history-header">
            <h3>Upload History</h3>
          </div>

          <div className="table-container">
            <table className="history-table">
              <thead>
                <tr>
                  <th>
                    <button type="button" className="history-table-sort-btn" onClick={toggleFileNameSort}>
                      File Name {sortDirection === 'asc' ? '↑' : '↓'}
                    </button>
                  </th>
                  <th>Date Upload</th>
                  <th>Records</th>
                  <th>Errors</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {sortedUploadHistory.map((item, index) => (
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