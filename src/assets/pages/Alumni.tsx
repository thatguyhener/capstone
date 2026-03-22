import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Alumni.css';

interface AlumniProps {
  onLogout: () => void;
}

interface AlumniStudent {
  id: string;
  fullName: string;
  program: string;
  yearGraduated: string;
  contact: string;
}

export default function Alumni({ onLogout }: AlumniProps) {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [formData, setFormData] = useState<AlumniStudent>({
    id: '',
    fullName: '',
    program: '',
    yearGraduated: '',
    contact: '',
  });

  const [alumni, setAlumni] = useState<AlumniStudent[]>(() => {
    const saved = localStorage.getItem('aics-alumni');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to load alumni', e);
      }
    }
    return [
      {
        id: '20206678',
        fullName: 'Kenneth Lyle D. Sohot',
        program: 'BSE',
        yearGraduated: '2026',
        contact: '0956-548-5893',
      },
      {
        id: '20206448',
        fullName: 'Neil John Y. Velasco',
        program: 'BSE',
        yearGraduated: '2026',
        contact: '0923-555-7876',
      },
      {
        id: '20206888',
        fullName: 'Hener Verdida',
        program: 'ICT',
        yearGraduated: '2025',
        contact: '0944-675-7789',
      },
      {
        id: '20206023',
        fullName: 'Queenie Mier L. Senantes',
        program: 'ABM',
        yearGraduated: '2024',
        contact: '0956-165-123',
      },
    ];
  });

  useEffect(() => {
    localStorage.setItem('aics-alumni', JSON.stringify(alumni));
  }, [alumni]);

  const filteredAlumni = alumni.filter((alum) => {
    const matchesSearch =
      alum.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alum.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesYear =
      selectedYear === '' || alum.yearGraduated === selectedYear;

    return matchesSearch && matchesYear;
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.id ||
      !formData.fullName ||
      !formData.program ||
      !formData.yearGraduated
    ) {
      alert('Please fill in all required fields');
      return;
    }

    setAlumni((prev) => [...prev, { ...formData }]);

    setFormData({
      id: '',
      fullName: '',
      program: '',
      yearGraduated: '',
      contact: '',
    });

    setIsAddModalOpen(false);
  };

  const availableYears = Array.from(
    new Set(alumni.map((alum) => alum.yearGraduated))
  ).sort((a, b) => Number(b) - Number(a));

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
      <main className="alumni-content">
        <header className="page-header">
          <h1>Alumni</h1>
          <p>View and manage alumni records from all programs</p>
        </header>

        {/* Controls: Search + Year Filter + Add */}
        <div className="controls">
          <input
            type="text"
            placeholder="Search by Name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />

          <select
            className="year-filter"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
          >
            <option value="">All Years</option>
            {availableYears.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>

          <button className="add-btn" onClick={() => setIsAddModalOpen(true)}>
            + Add Alumni
          </button>
        </div>

        {/* Table */}
        <div className="table-container">
          <table className="alumni-table">
            <thead>
              <tr>
                <th>STUDENT ID</th>
                <th>FULL NAME</th>
                <th>PROGRAM</th>
                <th>YEAR GRADUATED</th>
                <th>CONTACT</th>
              </tr>
            </thead>
            <tbody>
              {filteredAlumni.length > 0 ? (
                filteredAlumni.map((alum) => (
                  <tr key={alum.id}>
                    <td>{alum.id}</td>
                    <td>{alum.fullName}</td>
                    <td>{alum.program}</td>
                    <td>{alum.yearGraduated}</td>
                    <td>{alum.contact}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="no-results">
                    No alumni records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Add Alumni Modal */}
        {isAddModalOpen && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h2>Add New Alumni</h2>
                <button
                  className="modal-close"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit} className="modal-form">
                <div className="form-group">
                  <label>Student ID *</label>
                  <input
                    name="id"
                    value={formData.id}
                    onChange={handleChange}
                    required
                    placeholder="e.g. 20206678"
                  />
                </div>

                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Kenneth Lyle D. Sohot"
                  />
                </div>

                <div className="form-group">
                  <label>Program *</label>
                  <select
                    name="program"
                    value={formData.program}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Program</option>
                    <option value="SHS">SHS</option>
                    <option value="BSE">BSE</option>
                    <option value="ICT">ICT</option>
                    <option value="ABM">ABM</option>
                    <option value="HUMSS">HUMSS</option>
                    <option value="GAS">GAS</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Year Graduated *</label>
                  <input
                    name="yearGraduated"
                    value={formData.yearGraduated}
                    onChange={handleChange}
                    required
                    placeholder="e.g. 2026"
                  />
                </div>

                <div className="form-group">
                  <label>Contact Number</label>
                  <input
                    name="contact"
                    value={formData.contact}
                    onChange={handleChange}
                    placeholder="e.g. 0956-548-5893"
                  />
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setIsAddModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="save-btn">
                    Save Alumni
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}