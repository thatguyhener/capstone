import { useEffect, useMemo, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import './Archive.css';

interface ArchiveProps {
	onLogout: () => void;
	loggedInUsername: string;
	loggedInRole?: 'Admin' | 'Registrar';
	canAccessBackup?: boolean;
}

interface Student {
	recordId?: number;
	id: string;
	name: string;
	program: string;
	yearLevel: string;
	documentSubmitted: string;
	contact: string;
	email: string;
	address: string;
	status: 'Complete' | 'Incomplete' | 'Archived';
}

interface ApiStudent {
	id: number;
	student_id: string;
	first_name: string;
	middle_name?: string | null;
	last_name: string;
	full_name?: string;
	email: string;
	program: string;
	year_level: string;
	contact?: string | null;
	phone?: string | null;
	address?: string | null;
	status: string;
	document_submitted_date?: string | null;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const STUDENTS_API_URL = `${API_BASE_URL}/api/students/`;

const ITEMS_PER_PAGE = 10;

export default function Archive({ onLogout, loggedInUsername, loggedInRole = 'Admin', canAccessBackup = true }: ArchiveProps) {
	const location = useLocation();
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const [students, setStudents] = useState<Student[]>([]);
	const [searchTerm, setSearchTerm] = useState('');
	const [filterProgram, setFilterProgram] = useState('All Programs');
	const [filterYearLevel, setFilterYearLevel] = useState('All Year Levels');
	const [currentPage, setCurrentPage] = useState(1);
	const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
	const [isLoading, setIsLoading] = useState(false);
	const displayName = loggedInUsername.trim() || 'Administrator';
	const userInitials = displayName
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((namePart) => namePart[0].toUpperCase())
		.join('');

	const mapApiStatusToUiStatus = (status: string): Student['status'] => {
		if (status === 'Inactive') return 'Archived';
		if (status === 'Complete') return 'Complete';
		return 'Incomplete';
	};

	const mapApiStudentToStudent = (apiStudent: ApiStudent): Student => {
		const fullName =
			(apiStudent.full_name || `${apiStudent.first_name || ''} ${apiStudent.middle_name || ''} ${apiStudent.last_name || ''}`)
				.trim()
				.replace(/\s+/g, ' ');

		return {
			recordId: apiStudent.id,
			id: apiStudent.student_id,
			name: fullName,
			program: apiStudent.program || '',
			yearLevel: apiStudent.year_level || '',
			documentSubmitted: apiStudent.document_submitted_date || '',
			contact: apiStudent.contact || apiStudent.phone || '',
			email: apiStudent.email || '',
			address: apiStudent.address || '',
			status: mapApiStatusToUiStatus(apiStudent.status),
		};
	};

	const loadArchivedStudents = async () => {
		setIsLoading(true);

		try {
			const fetchedStudents: ApiStudent[] = [];
			let nextPageUrl: string | null = `${STUDENTS_API_URL}?status=Inactive`;

			while (nextPageUrl) {
				const response = await fetch(nextPageUrl);

				if (!response.ok) {
					throw new Error('Failed to load archived students from backend.');
				}

				const payload = await response.json();

				if (Array.isArray(payload)) {
					fetchedStudents.push(...payload);
					nextPageUrl = null;
				} else {
					const results = Array.isArray(payload.results) ? payload.results : [];
					fetchedStudents.push(...results);
					nextPageUrl = typeof payload.next === 'string' && payload.next ? payload.next : null;
				}
			}

			setStudents(fetchedStudents.map(mapApiStudentToStudent));
		} catch (error) {
			console.error('Failed to load archived students', error);
			alert('Unable to load Trash records from backend. Please check if backend is running.');
			setStudents([]);
		} finally {
			setIsLoading(false);
		}
	};

	useEffect(() => {
		loadArchivedStudents();
	}, []);

	const archivedStudents = students.filter((student) => student.status === 'Archived');

	const availablePrograms = useMemo(() => {
		return Array.from(new Set(archivedStudents.map((student) => student.program))).sort();
	}, [archivedStudents]);

	const availableYearLevels = useMemo(() => {
		return Array.from(new Set(archivedStudents.map((student) => student.yearLevel))).sort();
	}, [archivedStudents]);

	const filteredArchivedStudents = archivedStudents.filter((student) => {
		const searchValue = searchTerm.toLowerCase().trim();
		const matchesSearch =
			searchValue === '' ||
			student.name.toLowerCase().includes(searchValue) ||
			student.id.toLowerCase().includes(searchValue) ||
			student.contact.toLowerCase().includes(searchValue) ||
			student.program.toLowerCase().includes(searchValue);

		const matchesProgram =
			filterProgram === 'All Programs' || student.program === filterProgram;

		const matchesYearLevel =
			filterYearLevel === 'All Year Levels' || student.yearLevel === filterYearLevel;

		return matchesSearch && matchesProgram && matchesYearLevel;
	});

	const sortedArchivedStudents = [...filteredArchivedStudents].sort((left, right) => {
		const leftNumber = Number(left.id);
		const rightNumber = Number(right.id);

		if (Number.isFinite(leftNumber) && Number.isFinite(rightNumber)) {
			return sortDirection === 'asc' ? leftNumber - rightNumber : rightNumber - leftNumber;
		}

		const leftValue = left.id.toLowerCase();
		const rightValue = right.id.toLowerCase();

		if (leftValue < rightValue) return sortDirection === 'asc' ? -1 : 1;
		if (leftValue > rightValue) return sortDirection === 'asc' ? 1 : -1;
		return 0;
	});

	const toggleIdSort = () => {
		setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
		setCurrentPage(1);
	};

	const totalPages = Math.ceil(sortedArchivedStudents.length / ITEMS_PER_PAGE);
	const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
	const endIndex = startIndex + ITEMS_PER_PAGE;
	const paginatedStudents = sortedArchivedStudents.slice(startIndex, endIndex);

	const handlePreviousPage = () => {
		if (currentPage > 1) {
			setCurrentPage(currentPage - 1);
		}
	};

	const handleNextPage = () => {
		if (currentPage < totalPages) {
			setCurrentPage(currentPage + 1);
		}
	};

	const handlePageSelect = (pageNumber: number) => {
		setCurrentPage(pageNumber);
	};

	const handleUnarchive = async (student: Student) => {
		if (!student.recordId) {
			alert('Unable to restore this record because it is not linked to backend.');
			return;
		}

		try {
			const response = await fetch(`${STUDENTS_API_URL}${student.recordId}/`, {
				method: 'PATCH',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ status: 'Incomplete' }),
			});

			if (!response.ok) {
				const errorData = await response.json().catch(() => ({}));
				throw new Error(errorData?.detail || 'Failed to restore student.');
			}

			await loadArchivedStudents();
		} catch (error) {
			console.error('Failed to restore student', error);
			alert(error instanceof Error ? error.message : 'Unable to restore student.');
		}
	};

	const handleDelete = async (student: Student) => {
		const confirmed = window.confirm('Delete this archived student permanently?');
		if (!confirmed) return;

		if (!student.recordId) {
			alert('Unable to delete this record because it is not linked to backend.');
			return;
		}

		try {
			const response = await fetch(`${STUDENTS_API_URL}${student.recordId}/`, {
				method: 'DELETE',
			});

			if (!response.ok) {
				const errorData = await response.json().catch(() => ({}));
				throw new Error(errorData?.detail || 'Failed to delete student.');
			}

			await loadArchivedStudents();
		} catch (error) {
			console.error('Failed to delete student', error);
			alert(error instanceof Error ? error.message : 'Unable to delete student.');
		}
	};

	return (
		<div className="dashboard-layout">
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

			<button
				className="menu-toggle"
				onClick={() => setIsMenuOpen(!isMenuOpen)}
				aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
			>
				{isMenuOpen ? '✕' : '☰'}
			</button>

			<main className="archive-content">
				<header className="page-header">
					<h1>Trash</h1>
					<p>
						{isLoading
							? 'Loading archived students from backend...'
							: 'All students that were archived from the Students module appear here.'}
					</p>
				</header>

				<div className="archive-controls">
					<input
						type="text"
						className="archive-search"
						placeholder="Search by Name, ID, Contact, Program..."
						value={searchTerm}
						onChange={(e) => {
							setSearchTerm(e.target.value);
							setCurrentPage(1);
						}}
					/>

					<select
						className="archive-filter"
						value={filterProgram}
						onChange={(e) => {
							setFilterProgram(e.target.value);
							setCurrentPage(1);
						}}
					>
						<option>All Programs</option>
						{availablePrograms.map((program) => (
							<option key={program} value={program}>
								{program}
							</option>
						))}
					</select>

					<select
						className="archive-filter"
						value={filterYearLevel}
						onChange={(e) => {
							setFilterYearLevel(e.target.value);
							setCurrentPage(1);
						}}
					>
						<option>All Year Levels</option>
						{availableYearLevels.map((yearLevel) => (
							<option key={yearLevel} value={yearLevel}>
								{yearLevel}
							</option>
						))}
					</select>
				</div>

				<div className="archive-table-wrap">
					<table className="archive-table">
						<thead>
							<tr>
								<th>
									<button type="button" className="archive-table-sort-btn" onClick={toggleIdSort}>
										Student ID {sortDirection === 'asc' ? '↑' : '↓'}
									</button>
								</th>
								<th>Name</th>
								<th>Program</th>
								<th>Year Level</th>
								<th>Contact</th>
								<th>Action</th>
							</tr>
						</thead>
						<tbody>
							{paginatedStudents.length > 0 ? (
								paginatedStudents.map((student) => (
									<tr key={student.id}>
										<td>{student.id}</td>
										<td>{student.name}</td>
										<td>{student.program}</td>
										<td>{student.yearLevel}</td>
										<td>{student.contact || '—'}</td>
										<td>
											<div className="archive-actions">
												<button
													type="button"
													className="unarchive-btn"
													onClick={() => handleUnarchive(student)}
												>
													Restore
												</button>
												<button
													type="button"
													className="delete-btn"
													onClick={() => handleDelete(student)}
												>
													Delete
												</button>
											</div>
										</td>
									</tr>
								))
							) : (
								<tr>
									<td colSpan={6} className="no-archive">
										{isLoading
											? 'Loading archived students...'
											: archivedStudents.length > 0
											? 'No archived students match the selected filters.'
												: 'No archived students yet.'}
									</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>

				{filteredArchivedStudents.length > 0 && (
					<div className="archive-pagination">
						<button
							className="pagination-btn prev-btn"
							onClick={handlePreviousPage}
							disabled={currentPage === 1}
							title="Previous page"
							aria-label="Previous page"
						>
							‹
						</button>

						<div className="pagination-info">
							<span>{startIndex + 1}</span>
							<span>–</span>
							<span>{Math.min(endIndex, filteredArchivedStudents.length)}</span>
							<span>of</span>
							<span>{filteredArchivedStudents.length}</span>
						</div>

						<div className="pagination-pages">
							{Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
								<button
									key={pageNumber}
									className={`pagination-page ${pageNumber === currentPage ? 'active' : ''}`}
									onClick={() => handlePageSelect(pageNumber)}
								>
									{pageNumber}
								</button>
							))}
						</div>

						<button
							className="pagination-btn next-btn"
							onClick={handleNextPage}
							disabled={currentPage === totalPages}
							title="Next page"
							aria-label="Next page"
						>
							›
						</button>
					</div>
				)}
			</main>
		</div>
	);
}
