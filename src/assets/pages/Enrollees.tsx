import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Enrollees.css';

interface EnrolleesProps {
  onLogout: () => void;
}

interface Enrollee {
  id: string;
  fullName: string;
  program: string;
  yearLevel: string;
  applicationDate: string;
  documentsSubmitted: number;
  totalDocuments: number;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export default function Enrollees({ onLogout }: EnrolleesProps) {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Mock data 
  const enrollees: Enrollee[] = [
    {
      id: 'ENR001',
      fullName: 'VELASCO, NEIL Y.',
      program: 'BS Business Administration',
      yearLevel: '1st Year',
      applicationDate: '2026-06-17',
      documentsSubmitted: 1,
      totalDocuments: 5,
      status: 'Pending',
    },
  ];
  // Filter enrollees
  const filteredEnrollees = enrollees.filter((enrollee) => {
    const matchesSearch = enrollee.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollee.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'All' || enrollee.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Counts for badges
  const pendingCount = enrollees.filter(e => e.status === 'Pending').length;
  const approvedCount = enrollees.filter(e => e.status === 'Approved').length;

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
              <Link to="/dashboard">Dashboard</Link>
            </li>
            <li className={location.pathname === '/students' ? 'active' : ''}>
              <Link to="/students">Students</Link>
            </li>
            <li className={location.pathname === '/enrollees' ? 'active' : ''}>
              <Link to="/enrollees">Enrollees</Link>
            </li>
            <li className={location.pathname === '/alumni' ? 'active' : ''}>
              <Link to="/alumni">Alumni</Link>
            </li>
            <li className={location.pathname === '/report' ? 'active' : ''}>
              <Link to="/report">Report</Link>
            </li>
            <li className={location.pathname === '/backup' ? 'active' : ''}>
              <Link to="/backup">Backup</Link>
            </li>
            <li className={location.pathname === '/grades' ? 'active' : ''}>
              <Link to="/grades">Grades</Link>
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
      <main className="enrollees-content">
        <header className="page-header">
          <h1>Enrollees from Admission Portal</h1>
          <p>Review applications and requirements before transferring to master list</p>
        </header>

        {/* Stats Cards */}
        <div className="stats-cards">
          <div className="stat-card approved">
            <span className="stat-label">Approved (Transferred)</span>
            <span className="stat-value">{approvedCount}</span>
          </div>
          <div className="stat-card pending">
            <span className="stat-label">Pending Review</span>
            <span className="stat-value">{pendingCount}</span>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="controls">
          <input
            type="text"
            placeholder="Search by Name, ID, or Email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="status-filter"
          >
            <option value="All">All status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {/* Table */}
        <div className="table-container">
          <table className="enrollees-table">
            <thead>
              <tr>
                <th>FULL NAME</th>
                <th>PROGRAM</th>
                <th>YEAR LEVEL</th>
                <th>APPLICATION DATE</th>
                <th>DOCUMENTS</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredEnrollees.length > 0 ? (
                filteredEnrollees.map((enrollee) => (
                  <tr key={enrollee.id}>
                    <td>{enrollee.fullName}</td>
                    <td>{enrollee.program}</td>
                    <td>{enrollee.yearLevel}</td>
                    <td>{enrollee.applicationDate}</td>
                    <td>
                      {enrollee.documentsSubmitted}/{enrollee.totalDocuments}
                    </td>
                    <td>
                      <span className={`status-badge ${enrollee.status.toLowerCase()}`}>
                        {enrollee.status}
                      </span>
                    </td>
                    <td>
                      <button className="view-btn">View Details</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="no-results">
                    No enrollees found.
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