import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import './Enrollees.css';

interface EnrolleesProps {
  onLogout: () => void;
  loggedInUsername: string;
  loggedInRole?: 'Admin' | 'Registrar';
  canAccessBackup?: boolean;
}

interface Attachment {
  name: string;
  type: string;
  url: string;
  reviewStatus?: 'Pending' | 'Approved' | 'Rejected';
}

interface PersonalInformation {
  fullName: string;
  birthDate: string;
  contactNumber: string;
  program: string;
  guardianName: string;
  email: string;
  address: string;
  yearLevel: string;
  guardianContact: string;
}

interface Enrollee {
  recordId?: number;
  id: string;
  trackingNumber: string;
  fullName: string;
  program: string;
  yearLevel: string;
  applicationDate: string;
  documentsSubmitted: number;
  totalDocuments: number;
  status: 'Pending' | 'Approved';
  personalInfo: PersonalInformation;
  attachments?: Attachment[];
}

interface ApiEnrollee {
  id: number;
  enrollee_code: string;
  tracking_number: string;
  full_name: string;
  program: string;
  year_level: string;
  application_date: string;
  documents_submitted: number;
  total_documents: number;
  status: Enrollee['status'];
  birth_date?: string | null;
  contact_number?: string | null;
  guardian_name?: string | null;
  email?: string | null;
  address?: string | null;
  guardian_contact?: string | null;
  attachments?: Attachment[];
  personalInfo?: PersonalInformation;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const ENROLLEES_API_URL = `${API_BASE_URL}/api/enrollees/`;

export default function Enrollees({ onLogout, loggedInUsername, loggedInRole = 'Admin', canAccessBackup = true }: EnrolleesProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedEnrolleeId, setSelectedEnrolleeId] = useState<string | null>(null);
  const [viewingAttachment, setViewingAttachment] = useState<Attachment | null>(null);
  const displayName = loggedInUsername.trim() || 'Administrator';
  const userInitials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((namePart) => namePart[0].toUpperCase())
    .join('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | Enrollee['status']>('All');
  const [isLoading, setIsLoading] = useState(false);
  const requirementItems = [
    'Form 137',
    'Diploma/Certificate of Graduation',
    'Birth Certificate/PSA',
    'Good Moral Character',
  ];

  const [enrollees, setEnrollees] = useState<Enrollee[]>([]);

  const mapApiEnrolleeToUi = (apiEnrollee: ApiEnrollee): Enrollee => ({
    recordId: apiEnrollee.id,
    id: apiEnrollee.enrollee_code,
    trackingNumber: apiEnrollee.tracking_number,
    fullName: apiEnrollee.full_name,
    program: apiEnrollee.program,
    yearLevel: apiEnrollee.year_level,
    applicationDate: apiEnrollee.application_date,
    documentsSubmitted: apiEnrollee.documents_submitted,
    totalDocuments: apiEnrollee.total_documents,
    status: apiEnrollee.status,
    personalInfo: apiEnrollee.personalInfo || {
      fullName: apiEnrollee.full_name,
      birthDate: apiEnrollee.birth_date || '',
      contactNumber: apiEnrollee.contact_number || '',
      program: apiEnrollee.program,
      guardianName: apiEnrollee.guardian_name || '',
      email: apiEnrollee.email || '',
      address: apiEnrollee.address || '',
      yearLevel: apiEnrollee.year_level,
      guardianContact: apiEnrollee.guardian_contact || '',
    },
    attachments: Array.isArray(apiEnrollee.attachments) ? apiEnrollee.attachments : [],
  });

  const loadEnrollees = async () => {
    setIsLoading(true);

    try {
      const fetchedEnrollees: ApiEnrollee[] = [];
      let nextPageUrl: string | null = ENROLLEES_API_URL;

      while (nextPageUrl) {
        const response = await fetch(nextPageUrl);

        if (!response.ok) {
          throw new Error('Failed to load enrollees from backend.');
        }

        const payload = await response.json();

        if (Array.isArray(payload)) {
          fetchedEnrollees.push(...payload);
          nextPageUrl = null;
        } else {
          const results = Array.isArray(payload.results) ? payload.results : [];
          fetchedEnrollees.push(...results);
          nextPageUrl = typeof payload.next === 'string' && payload.next ? payload.next : null;
        }
      }

      setEnrollees(fetchedEnrollees.map(mapApiEnrolleeToUi));
    } catch (error) {
      console.error('Failed to fetch enrollees', error);
      alert('Unable to load enrollees from backend. Please check if backend is running.');
      setEnrollees([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadEnrollees();
  }, []);

  useEffect(() => {
    if (window.innerWidth < 1024 && isMenuOpen) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }

    document.body.style.overflow = '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const closeMenuOnMobile = () => {
    if (window.innerWidth < 1024) {
      setIsMenuOpen(false);
    }
  };

  const selectedEnrollee = selectedEnrolleeId
    ? enrollees.find((enrollee) => enrollee.id === selectedEnrolleeId) ?? null
    : null;

  const handleAttachmentStatusUpdate = async (
    enrolleeId: string,
    attachmentIndex: number,
    status: Attachment['reviewStatus'],
  ) => {
    if (!status) return;

    const enrollee = enrollees.find((entry) => entry.id === enrolleeId);
    if (!enrollee?.recordId) {
      alert('Unable to update this enrollee because it is not linked to backend.');
      return;
    }

    const updatedAttachments = (enrollee.attachments ?? []).map((attachment, index) =>
      index === attachmentIndex ? { ...attachment, reviewStatus: status } : attachment,
    );

    const allRequirementsApproved =
      updatedAttachments.length >= requirementItems.length &&
      updatedAttachments
        .slice(0, requirementItems.length)
        .every((attachment) => attachment.reviewStatus === 'Approved');

    const nextStatus: Enrollee['status'] = allRequirementsApproved ? 'Approved' : 'Pending';

    try {
      const response = await fetch(`${ENROLLEES_API_URL}${enrollee.recordId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          attachments: updatedAttachments,
          status: nextStatus,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.detail || 'Failed to update enrollee review status.');
      }

      await loadEnrollees();
    } catch (error) {
      console.error('Failed to update enrollee', error);
      alert(error instanceof Error ? error.message : 'Unable to save review changes.');
    }
  };

  const handleReviewRequirements = (enrollee: Enrollee) => {
    setSelectedEnrolleeId(enrollee.id);
  };

  const closeReviewModal = () => {
    setSelectedEnrolleeId(null);
    setViewingAttachment(null);
  };

  // Filter enrollees
  const filteredEnrollees = enrollees.filter((enrollee) => {
    const matchesSearch = enrollee.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollee.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollee.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'All' || enrollee.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Counts for badges
  const pendingCount = enrollees.filter(e => e.status === 'Pending').length;
  const approvedCount = enrollees.filter(e => e.status === 'Approved').length;
  const selectedRequirements = selectedEnrollee
    ? requirementItems.map((item, index) => {
      const attachment = selectedEnrollee.attachments?.[index];
      const reviewStatus = attachment?.reviewStatus ?? 'Pending';
      const isSubmitted = index < selectedEnrollee.documentsSubmitted;

      return {
        item,
        index,
        attachment,
        reviewStatus,
        isSubmitted,
      };
    })
    : [];

  const pendingRequirementCount = selectedRequirements.filter((req) => req.reviewStatus === 'Pending').length;
  const approvedRequirementCount = selectedRequirements.filter((req) => req.reviewStatus === 'Approved').length;
  const redoRequirementCount = selectedRequirements.filter((req) => req.reviewStatus === 'Rejected').length;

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
            <li>
              <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'active' : '')} onClick={closeMenuOnMobile}>Dashboard</NavLink>
            </li>
            <li>
              <NavLink to="/students" className={({ isActive }) => (isActive ? 'active' : '')} onClick={closeMenuOnMobile}>Students</NavLink>
            </li>
            <li>
              <NavLink to="/grades" className={({ isActive }) => (isActive ? 'active' : '')} onClick={closeMenuOnMobile}>Grades</NavLink>
            </li>
            <li>
              <NavLink to="/enrollees" className={({ isActive }) => (isActive ? 'active' : '')} onClick={closeMenuOnMobile}>Enrollees</NavLink>
            </li>
            <li>
              <NavLink to="/alumni" className={({ isActive }) => (isActive ? 'active' : '')} onClick={closeMenuOnMobile}>Alumni</NavLink>
            </li>
            <li>
              <NavLink to="/archive" className={({ isActive }) => (isActive ? 'active' : '')} onClick={closeMenuOnMobile}>Trash</NavLink>
            </li>
            <li>
              <NavLink to="/report" className={({ isActive }) => (isActive ? 'active' : '')} onClick={closeMenuOnMobile}>Report</NavLink>
            </li>
            {canAccessBackup ? (
              <li>
                <NavLink to="/backup" className={({ isActive }) => (isActive ? 'active' : '')} onClick={closeMenuOnMobile}>Backup</NavLink>
              </li>
            ) : null}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={() => { closeMenuOnMobile(); onLogout(); }}>
            → LOGOUT
          </button>
        </div>
      </aside>

      {isMenuOpen ? <button className="mobile-sidebar-overlay" onClick={() => setIsMenuOpen(false)} aria-label="Close menu overlay" /> : null}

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
          <p>
            {isLoading
              ? 'Loading enrollees from backend...'
              : 'Track admission status by tracking number and review each submitted document'}
          </p>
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
            placeholder="Search by Name, ID, or Tracking Number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | Enrollee['status'])}
            className="status-filter"
          >
            <option value="All">All status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
          </select>
        </div>

        {/* Table */}
        <div className="table-container">
          <table className="enrollees-table">
            <thead>
              <tr>
                <th>FULL NAME</th>
                <th>TRACKING NO.</th>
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
                    <td>{enrollee.trackingNumber}</td>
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
                      <div className="action-buttons">
                        <button
                          className="action-btn review"
                          onClick={() => handleReviewRequirements(enrollee)}
                        >
                          Review
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="no-results">
                    {isLoading ? 'Loading enrollees...' : 'No enrollees found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>

      {selectedEnrollee && (
        <div className="review-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="review-modal-title">
          <div className="review-modal application-review-modal">
            <div className="review-modal-header application-review-header">
              <div>
                <h2 id="review-modal-title">Application Review</h2>
                <p>
                  {selectedEnrollee.personalInfo.fullName} • {selectedEnrollee.trackingNumber}
                </p>
              </div>
              <button className="review-modal-close" onClick={closeReviewModal} aria-label="Close review modal">
                ✕
              </button>
            </div>

            <div className="review-modal-body">
              <div className="personal-information-section">
                <h3>Personal Information</h3>
                <div className="personal-information-card">
                  <div className="personal-info-grid">
                    <div className="personal-info-item">
                      <span>Full Name</span>
                      <strong>{selectedEnrollee.personalInfo.fullName}</strong>
                    </div>
                    <div className="personal-info-item">
                      <span>Email</span>
                      <strong>{selectedEnrollee.personalInfo.email}</strong>
                    </div>
                    <div className="personal-info-item">
                      <span>Birth Date</span>
                      <strong>{selectedEnrollee.personalInfo.birthDate}</strong>
                    </div>
                    <div className="personal-info-item">
                      <span>Address</span>
                      <strong>{selectedEnrollee.personalInfo.address}</strong>
                    </div>
                    <div className="personal-info-item">
                      <span>Contact Number</span>
                      <strong>{selectedEnrollee.personalInfo.contactNumber}</strong>
                    </div>
                    <div className="personal-info-item">
                      <span>Year Level</span>
                      <strong>{selectedEnrollee.personalInfo.yearLevel}</strong>
                    </div>
                    <div className="personal-info-item">
                      <span>Program</span>
                      <strong>{selectedEnrollee.personalInfo.program}</strong>
                    </div>
                    <div className="personal-info-item">
                      <span>Guardian Contact</span>
                      <strong>{selectedEnrollee.personalInfo.guardianContact}</strong>
                    </div>
                    <div className="personal-info-item full-row">
                      <span>Guardian Name</span>
                      <strong>{selectedEnrollee.personalInfo.guardianName}</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="requirements-section">
                <h3>Document Requirements</h3>

                <div className="requirement-stats-row">
                  <div className="requirement-stat pending">
                    <span>Pending review</span>
                    <strong>{pendingRequirementCount}</strong>
                  </div>
                  <div className="requirement-stat approved">
                    <span>Approved</span>
                    <strong>{approvedRequirementCount}</strong>
                  </div>
                  <div className="requirement-stat redo">
                    <span>Need Redo</span>
                    <strong>{redoRequirementCount}</strong>
                  </div>
                </div>

                <ul className="document-requirements-list">
                  {selectedRequirements.map((requirement) => (
                    <li
                      key={requirement.item}
                      className={`document-requirement-card ${requirement.reviewStatus.toLowerCase()}`}
                    >
                      <div className="document-requirement-top">
                        <p>{requirement.item}</p>
                        {requirement.reviewStatus === 'Approved' && (
                          <span className="verified-pill">Verified</span>
                        )}
                      </div>

                      <div className="document-requirement-actions">
                        {requirement.attachment ? (
                          <button
                            className="view-document-btn"
                            onClick={() => setViewingAttachment(requirement.attachment as Attachment)}
                            title="View attached document"
                          >
                            View document
                          </button>
                        ) : (
                          <span className="document-missing-label">No file submitted yet</span>
                        )}

                        <div className="requirement-action-buttons">
                          <button
                            className="requirement-action pass"
                            onClick={() => handleAttachmentStatusUpdate(selectedEnrollee.id, requirement.index, 'Approved')}
                            disabled={!requirement.isSubmitted || requirement.reviewStatus === 'Approved'}
                          >
                            ✓ Pass
                          </button>
                          <button
                            className="requirement-action redo"
                            onClick={() => handleAttachmentStatusUpdate(selectedEnrollee.id, requirement.index, 'Rejected')}
                            disabled={!requirement.isSubmitted || requirement.reviewStatus === 'Rejected'}
                          >
                            ✕ Redo
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="review-modal-footer">
              <button className="action-btn review" onClick={closeReviewModal}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {viewingAttachment && (
        <div className="attachment-viewer-overlay" role="dialog" aria-modal="true">
          <div className="attachment-viewer">
            <div className="attachment-viewer-header">
              <h3>{viewingAttachment.name}</h3>
              <button
                className="attachment-viewer-close"
                onClick={() => setViewingAttachment(null)}
                aria-label="Close attachment viewer"
              >
                ✕
              </button>
            </div>
            <div className="attachment-viewer-content">
              {viewingAttachment.type === 'image' || viewingAttachment.url.includes('placeholder') ? (
                <img src={viewingAttachment.url} alt={viewingAttachment.name} />
              ) : (
                <div className="attachment-placeholder">
                  <p>📄 {viewingAttachment.name}</p>
                  <a href={viewingAttachment.url} target="_blank" rel="noopener noreferrer" className="download-link">
                    Download Document
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}