# Django Backend CRUD Implementation Summary

## What Was Created

### 1. **Enhanced Student Model** (`adminreg/models.py`)

The Student model has been expanded with comprehensive fields:

```python
class Student(models.Model):
    # Basic Info
    student_id        → CharField(unique=True)     # Student number
    first_name        → CharField()
    middle_name       → CharField(optional)
    last_name         → CharField()
    email             → EmailField(unique=True)
    phone             → CharField(optional)

    # Personal Info
    birth_date        → DateField(optional)
    gender            → CharField(choices: M/F/Other)

    # Academic Info
    program           → CharField()                 # College/SHS/etc
    year_level        → CharField()                 # G11, 2nd Year, etc

    # Address
    address           → CharField(optional)
    city              → CharField(optional)
    province          → CharField(optional)
    postal_code       → CharField(optional)

    # Additional
    contact           → CharField(optional)         # Alternative contact
    status            → CharField(choices: Complete, Incomplete, Active, Inactive, Graduated, Transferred)
    document_submitted_date → DateField(optional)

    # Metadata
    created_at        → DateTimeField(auto)
    updated_at        → DateTimeField(auto)
```

---

### 2. **StudentSerializer** (`adminreg/serializers.py`)

- Includes a computed `full_name` field (auto-concatenates first/middle/last)
- Read-only fields: `id`, `created_at`, `updated_at`
- Validates all inputs before saving

---

### 3. **StudentViewSet** (`adminreg/views.py`)

RESTful CRUD operations:

- **List** - `GET /api/students/` (with filtering, search, ordering, pagination)
- **Create** - `POST /api/students/`
- **Retrieve** - `GET /api/students/{id}/`
- **Update** - `PUT /api/students/{id}/` (full update)
- **Partial Update** - `PATCH /api/students/{id}/` (partial update)
- **Delete** - `DELETE /api/students/{id}/`

Includes built-in filtering by:

- `program`
- `year_level`
- `status`

Search by:

- `student_id`
- `first_name`
- `last_name`
- `email`
- `phone`

Ordering by:

- `created_at`
- `student_id`
- `first_name`

---

### 4. **Updated Configuration**

**settings.py:**

- Fixed typo: `rest_xframework` → `rest_framework`
- Added `django-filter` to REST configuration
- Enabled pagination (20 items per page)
- Enabled search, ordering, filtering filters

**urls.py:**

- Registered StudentViewSet with DRF router
- All endpoints available at `/api/students/`

**requirements.txt:**

- Added `django-filter==25.1`

---

## Setup & Migration Steps

### 1. Install new dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Run migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

This will:

- Create the new Student table with all fields
- Handle any existing data (nullable/default fields)

### 3. Start the server

```bash
python manage.py runserver
```

Server runs at: `http://localhost:8000`

### 4. Test the API

Open browser or use Postman/curl:

```bash
# List all students
curl http://localhost:8000/api/students/

# Create a student
curl -X POST http://localhost:8000/api/students/ \
  -H "Content-Type: application/json" \
  -d '{"student_id":"20210001","first_name":"John","last_name":"Doe","email":"john@email.com","program":"College","year_level":"1st Year"}'

# Get one student
curl http://localhost:8000/api/students/1/

# Update a student
curl -X PATCH http://localhost:8000/api/students/1/ \
  -H "Content-Type: application/json" \
  -d '{"status":"Active"}'

# Delete a student
curl -X DELETE http://localhost:8000/api/students/1/
```

---

## Frontend Integration (React)

The frontend Students.tsx is already built with CRUD UI. Connect it to the API:

### Example API calls (add to `Students.tsx`):

```typescript
const API_BASE = "http://localhost:8000/api";

// LIST students
const fetchStudents = async (search = "", filters = {}) => {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.append(key, value);
  });

  const response = await fetch(`${API_BASE}/students/?${params}`);
  return response.json();
};

// CREATE student
const createStudent = async (studentData) => {
  const response = await fetch(`${API_BASE}/students/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(studentData),
  });
  return response.json();
};

// RETRIEVE student
const getStudent = async (id) => {
  const response = await fetch(`${API_BASE}/students/${id}/`);
  return response.json();
};

// UPDATE student (full)
const updateStudent = async (id, studentData) => {
  const response = await fetch(`${API_BASE}/students/${id}/`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(studentData),
  });
  return response.json();
};

// PARTIAL UPDATE student
const patchStudent = async (id, partialData) => {
  const response = await fetch(`${API_BASE}/students/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(partialData),
  });
  return response.json();
};

// DELETE student
const deleteStudent = async (id) => {
  const response = await fetch(`${API_BASE}/students/${id}/`, {
    method: "DELETE",
  });
  return response.status === 204;
};
```

### Update localStorage calls to API:

**In `openAddEditModal()` → `handleSubmit()`:**

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!validateForm()) return;

  try {
    if (editingStudent) {
      // Update
      const updated = await updateStudent(editingStudent.id, formData);
      setStudents((prev) =>
        prev.map((s) => (s.id === editingStudent.id ? updated : s)),
      );
    } else {
      // Create
      const created = await createStudent(formData);
      setStudents((prev) => [...prev, created]);
    }
    setIsAddEditModalOpen(false);
  } catch (error) {
    console.error("Error saving student:", error);
  }
};
```

---

## API Response Format

### Success Response (200/201)

```json
{
  "id": 1,
  "student_id": "20208678",
  "first_name": "Kenneth",
  "last_name": "Sohot",
  "full_name": "Kenneth Sohot",
  "email": "kenneth@email.com",
  "program": "SHS",
  "year_level": "G11",
  "status": "Complete",
  ...
}
```

### List Response (200)

```json
{
  "count": 25,
  "next": "http://localhost:8000/api/students/?page=2",
  "previous": null,
  "results": [...]
}
```

### Error Response (400)

```json
{
  "student_id": ["Student with this Student id already exists."],
  "email": ["This field may not be blank."]
}
```

---

## Available Query Parameters

| Parameter    | Example                  | Notes                                     |
| ------------ | ------------------------ | ----------------------------------------- |
| `page`       | `?page=1`                | Pagination (default: 1)                   |
| `search`     | `?search=Kenneth`        | Search across multiple fields             |
| `program`    | `?program=College`       | Filter by program                         |
| `year_level` | `?year_level=2nd%20Year` | Filter by year level                      |
| `status`     | `?status=Active`         | Filter by status                          |
| `ordering`   | `?ordering=-created_at`  | Order results (prefix `-` for descending) |

### Example Combinations:

```
/api/students/?page=1&program=College&status=Active&ordering=-created_at
/api/students/?search=Kenneth&program=SHS
```

---

## Database Schema (Created by Migration)

```
adminreg_student
├── id (PK)
├── student_id (UNIQUE)
├── first_name
├── middle_name
├── last_name
├── email (UNIQUE)
├── phone
├── birth_date
├── gender
├── program
├── year_level
├── address
├── city
├── province
├── postal_code
├── contact
├── status
├── document_submitted_date
├── created_at (INDEX)
├── updated_at
```

---

## Troubleshooting

### Issue: `rest_framework` not found

**Solution:**

```bash
pip install djangorestframework
pip install -r requirements.txt
```

### Issue: Migrations not applying

**Solution:**

```bash
python manage.py makemigrations adminreg
python manage.py migrate adminreg
```

### Issue: CORS errors in frontend

**Ensure settings.py has:**

```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",  # Your React dev server
]
```

### Issue: Duplicate student_id error

**Solution:** Make sure `student_id` is unique in your test data.

---

## Next Steps (Optional)

1. **Create other models** (EnrollmentRecord, Grades, Alumni, etc.) using the same pattern
2. **Add authentication** - Protect endpoints with JWT or session auth
3. **Add pagination** - Already configured for 20 items per page
4. **Add admin interface** - Register models in Django admin
5. **Deploy to production** - Use gunicorn + nginx
