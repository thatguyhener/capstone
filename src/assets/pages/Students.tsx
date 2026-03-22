import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Students.css';

interface StudentsProps {
  onLogout: () => void;
}

interface Student {
  id: string;
  name: string;
  program: string;
  yearLevel: string;
  documentSubmitted: string;
  contact: string;
  email: string;
  address: string;
  status: 'Complete' | 'Incomplete';
}

const STORAGE_KEY = 'aics-students';

export default function Students({ onLogout }: StudentsProps) {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterProgram, setFilterProgram] = useState('All Programs');
  const [filterYearLevel, setFilterYearLevel] = useState('');
  const [filterSection, setFilterSection] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<string | null>(null);
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null); // ← NEW: for view details

  // Form state for add/edit
  const [formData, setFormData] = useState<Student>({
    id: '',
    name: '',
    program: '',
    yearLevel: '',
    documentSubmitted: '',
    contact: '',
    email: '',
    address: '',
    status: 'Incomplete',
  });

  // Errors for add/edit
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof Student, string>>>({});

  // Students data
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to load students', e);
      }
    }
    return [
      {
        id: '20208678',
        name: 'Kenneth Lyle D. Sohot',
        program: 'SHS',
        yearLevel: 'G11',
        documentSubmitted: '2026-05-17',
        contact: '0956-548-5863',
        email: 'kenneth.sohot@email.com',
        address: '123 Main St, Bacoor, Cavite',
        status: 'Complete',
      },
      {
        id: '20204448',
        name: 'Neil John Y. Velasco',
        program: 'College',
        yearLevel: '2nd Year',
        documentSubmitted: '2026-07-02',
        contact: '0922-555-7890',
        email: 'neil.velasco@email.com',
        address: '456 Oak Ave, Bacoor, Cavite',
        status: 'Complete',
      },
      {
        id: '20203223',
        name: 'Queenie Mier L. Senantes',
        program: 'College',
        yearLevel: '4th Year',
        documentSubmitted: '2026-03-29',
        contact: '0998-132-1234',
        email: 'queenie.senantes@email.com',
        address: '789 Pine Rd, Bacoor, Cavite',
        status: 'Incomplete',
      },
      {
        id: '20203224',
        name: 'Dean Paul D. Quiyo',
        program: 'College',
        yearLevel: '4th Year',
        documentSubmitted: '2026-03-29',
        contact: '0998-132-1234',
        email: 'dean.quiyo@email.com',
        address: '321 Elm St, Bacoor, Cavite',
        status: 'Incomplete',
      },
    ];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  }, [students]);

  const filteredStudents = students.filter((student) => {
    const search = searchTerm.toLowerCase();
    const matchesSearch =
      student.name.toLowerCase().includes(search) ||
      student.id.toLowerCase().includes(search) ||
      student.program.toLowerCase().includes(search) ||
      student.contact.toLowerCase().includes(search);

    const matchesProgram = filterProgram === 'All Programs' || student.program === filterProgram;
    const matchesYearLevel = filterYearLevel === '' || student.yearLevel.toLowerCase().includes(filterYearLevel.toLowerCase());
    const matchesStatus = filterStatus === 'All' || student.status === filterStatus;

    return matchesSearch && matchesProgram && matchesYearLevel && matchesStatus;
  });

  // Validation
  const validateForm = () => {
    const errors: Partial<Record<keyof Student, string>> = {};

    const idTrimmed = formData.id.trim();
    if (!idTrimmed) errors.id = 'Student ID is required';
    else if (!editingStudent && students.some((s) => s.id === idTrimmed)) {
      errors.id = 'This ID already exists';
    }

    if (!formData.name.trim()) errors.name = 'Full Name is required';
    if (!formData.program.trim()) errors.program = 'Program is required';
    if (!formData.yearLevel.trim()) errors.yearLevel = 'Year Level is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const isFormValid =
    formData.id.trim() !== '' &&
    formData.name.trim() !== '' &&
    formData.program.trim() !== '' &&
    formData.yearLevel.trim() !== '' &&
    !Object.values(formErrors).some((error) => Boolean(error));

  // Open add/edit modal
  const openAddEditModal = (student?: Student) => {
    if (student) {
      setEditingStudent(student);
      setFormData(student);
    } else {
      setEditingStudent(null);
      setFormData({
        id: '',
        name: '',
        program: '',
        yearLevel: '',
        documentSubmitted: '',
        contact: '',
        email: '',
        address: '',
        status: 'Incomplete',
      });
    }
    setFormErrors({});
    setIsAddEditModalOpen(true);
  };

  // Handle form change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next[name as keyof Student];
      return next;
    });
  };

  // Submit add/edit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (editingStudent) {
      setStudents((prev) =>
        prev.map((s) => (s.id === editingStudent.id ? { ...formData } : s))
      );
    } else {
      setStudents((prev) => [...prev, { ...formData }]);
    }

    setIsAddEditModalOpen(false);
  };

  // Open delete modal
  const openDeleteConfirm = (id: string) => {
    setStudentToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (studentToDelete) {
      setStudents((prev) => prev.filter((s) => s.id !== studentToDelete));
    }
    setIsDeleteModalOpen(false);
    setStudentToDelete(null);
  };

  const cancelDelete = () => {
    setIsDeleteModalOpen(false);
    setStudentToDelete(null);
  };

  // NEW: Open view details modal
  const openViewModal = (student: Student) => {
    setViewingStudent(student);
  };

  const closeViewModal = () => {
    setViewingStudent(null);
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
      <main className="students-content">
        <header className="page-header">
          <h1>Students</h1>
          <p>Manage and view all enrolled students.</p>
        </header>

        <div className="controls">
          <input
            type="text"
            placeholder="Search by Name, ID, Email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <button className="add-btn" onClick={() => openAddEditModal()}>
            + Add New Student
          </button>
        </div>

        <div className="filters">
          <div className="filter-group">
            <label>Program</label>
            <select value={filterProgram} onChange={(e) => setFilterProgram(e.target.value)}>
              <option>All Programs</option>
              <option>SHS</option>
              <option>College</option>
              <option>STEM</option>
              <option>ICT</option>
              <option>ABM</option>
              <option>HUMSS</option>
              <option>BS Entrepreneurship</option>
            </select>
          </div>
          <div className="filter-group">
            <label>Year Level</label>
            <input
              type="text"
              placeholder="e.g. G11, 2nd Year"
              value={filterYearLevel}
              onChange={(e) => setFilterYearLevel(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <label>Section</label>
            <input
              type="text"
              placeholder="e.g. 011"
              value={filterSection}
              onChange={(e) => setFilterSection(e.target.value)}
              disabled
            />
          </div>
          <div className="filter-group">
            <label>Requirement Status</label>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option>All</option>
              <option>Complete</option>
              <option>Incomplete</option>
            </select>
          </div>
        </div>

        <div className="table-container">
          <table className="students-table">
            <thead>
              <tr>
                <th>STUDENT ID</th>
                <th>NAME</th>
                <th>TYPE (COLLEGE/SHS)</th>
                <th>GRADE/YEAR</th>
                <th>DOCUMENT SUBMITTED</th>
                <th>CONTACT</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>{student.id}</td>
                    <td>{student.name}</td>
                    <td>{student.program}</td>
                    <td>{student.yearLevel}</td>
                    <td>{student.documentSubmitted}</td>
                    <td>{student.contact}</td>
                    <td>
                      <span className={student.status === 'Complete' ? 'status-complete' : 'status-incomplete'}>
                        {student.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="action-btn view"
                        onClick={() => openViewModal(student)}
                      >
                        View Details
                      </button>
                      <button
                        className="action-btn edit"
                        onClick={() => openAddEditModal(student)}
                      >
                        Edit
                      </button>
                      <button
                        className="action-btn delete"
                        onClick={() => openDeleteConfirm(student.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="no-results">
                    No students found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Add/Edit Modal */}
        {isAddEditModalOpen && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h2>{editingStudent ? 'Edit Student' : 'Add New Student'}</h2>
                <button className="modal-close" onClick={() => setIsAddEditModalOpen(false)}>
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
                    disabled={editingStudent ? true : false}
                    className={formErrors.id ? 'input-error' : ''}
                  />
                  {formErrors.id && <span className="error-text">{formErrors.id}</span>}
                </div>

                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className={formErrors.name ? 'input-error' : ''}
                  />
                  {formErrors.name && <span className="error-text">{formErrors.name}</span>}
                </div>

                <div className="form-group">
                  <label>Program *</label>
                  <select
                    name="program"
                    value={formData.program}
                    onChange={handleChange}
                    required
                    className={formErrors.program ? 'input-error' : ''}
                  >
                    <option value="">Select Program</option>
                    <option value="SHS">SHS</option>
                    <option value="College">College</option>
                  </select>
                  {formErrors.program && <span className="error-text">{formErrors.program}</span>}
                </div>

                <div className="form-group">
                  <label>Year Level *</label>
                  <input
                    name="yearLevel"
                    value={formData.yearLevel}
                    onChange={handleChange}
                    required
                    className={formErrors.yearLevel ? 'input-error' : ''}
                  />
                  {formErrors.yearLevel && <span className="error-text">{formErrors.yearLevel}</span>}
                </div>

                <div className="form-group">
                  <label>Document Submitted Date</label>
                  <input
                    name="documentSubmitted"
                    type="date"
                    value={formData.documentSubmitted}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label>Contact Number</label>
                  <input
                    name="contact"
                    value={formData.contact}
                    onChange={handleChange}
                    className={formErrors.contact ? 'input-error' : ''}
                  />
                  {formErrors.contact && <span className="error-text">{formErrors.contact}</span>}
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={formErrors.email ? 'input-error' : ''}
                  />
                  {formErrors.email && <span className="error-text">{formErrors.email}</span>}
                </div>

                <div className="form-group">
                  <label>Address</label>
                  <input
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className={formErrors.address ? 'input-error' : ''}
                  />
                  {formErrors.address && <span className="error-text">{formErrors.address}</span>}
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={formData.status} onChange={handleChange}>
                    <option value="Complete">Complete</option>
                    <option value="Incomplete">Incomplete</option>
                  </select>
                </div>

                <div className="modal-actions">
                  <button type="button" className="cancel-btn" onClick={() => setIsAddEditModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="save-btn" disabled={!isFormValid}>
                    {editingStudent ? 'Update Student' : 'Save Student'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* View Details Modal */}
        {viewingStudent && (
          <div className="modal-overlay">
            <div className="modal view-modal">
              <div className="modal-header">
                <h2>Student Details</h2>
                <button className="modal-close" onClick={closeViewModal}>
                  ×
                </button>
              </div>

              <div className="modal-body">
                <div className="detail-item">
                  <span className="detail-label">Student ID:</span>
                  <span className="detail-value">{viewingStudent.id}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Full Name:</span>
                  <span className="detail-value">{viewingStudent.name}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Program:</span>
                  <span className="detail-value">{viewingStudent.program}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Year Level:</span>
                  <span className="detail-value">{viewingStudent.yearLevel}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Document Submitted:</span>
                  <span className="detail-value">
                    {viewingStudent.documentSubmitted || 'Not submitted'}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Contact Number:</span>
                  <span className="detail-value">
                    {viewingStudent.contact || 'Not provided'}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Email:</span>
                  <span className="detail-value">
                    {viewingStudent.email || 'Not provided'}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Address:</span>
                  <span className="detail-value">
                    {viewingStudent.address || 'Not provided'}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Status:</span>
                  <span
                    className={
                      viewingStudent.status === 'Complete'
                        ? 'status-complete'
                        : 'status-incomplete'
                    }
                  >
                    {viewingStudent.status}
                  </span>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={closeViewModal}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {isDeleteModalOpen && (
          <div className="modal-overlay">
            <div className="modal delete-confirm-modal">
              <div className="modal-header">
                <h2>Confirm Delete</h2>
                <button className="modal-close" onClick={cancelDelete}>
                  ×
                </button>
              </div>

              <div className="modal-body">
                <p>Are you sure you want to delete this student?</p>
                <p className="student-info">
                  <strong>{students.find((s) => s.id === studentToDelete)?.name}</strong> <br />
                  (ID: {studentToDelete})
                </p>
                <p>This action cannot be undone.</p>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={cancelDelete}>
                  Cancel
                </button>
                <button type="button" className="delete-confirm-btn" onClick={confirmDelete}>
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}