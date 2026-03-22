# Quick Start Guide - Django Backend CRUD

## 🚀 5-Minute Setup

### Step 1: Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### Step 2: Run Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### Step 3: Start Server

```bash
python manage.py runserver
```

Server is now at: `http://localhost:8000`

---

## 📡 Test CRUD Operations

### Test in Browser

1. Open `http://localhost:8000/api/students/`
2. You should see a browsable API interface

### Quick Test Requests

**Create a Student:**

```bash
curl -X POST http://localhost:8000/api/students/ \
  -H "Content-Type: application/json" \
  -d '{
    "student_id": "20210001",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@email.com",
    "program": "College",
    "year_level": "1st Year"
  }'
```

**Get All Students:**

```bash
curl http://localhost:8000/api/students/
```

**Get One Student:**

```bash
curl http://localhost:8000/api/students/1/
```

**Update Student:**

```bash
curl -X PATCH http://localhost:8000/api/students/1/ \
  -H "Content-Type: application/json" \
  -d '{"status": "Active"}'
```

**Delete Student:**

```bash
curl -X DELETE http://localhost:8000/api/students/1/
```

---

## 🔐 Admin Dashboard

1. Create superuser:

```bash
python manage.py createsuperuser
```

2. Visit `http://localhost:8000/admin/`
3. Login with superuser account
4. Manage students directly from admin

---

## 📋 API Endpoints Reference

| Method | URL                   | Action             |
| ------ | --------------------- | ------------------ |
| GET    | `/api/students/`      | List all students  |
| POST   | `/api/students/`      | Create new student |
| GET    | `/api/students/{id}/` | Get one student    |
| PUT    | `/api/students/{id}/` | Full update        |
| PATCH  | `/api/students/{id}/` | Partial update     |
| DELETE | `/api/students/{id}/` | Delete student     |

---

## 🔍 Filtering & Search

```
# By program
/api/students/?program=College

# By status
/api/students/?status=Active

# Search
/api/students/?search=Kenneth

# Multiple filters
/api/students/?program=College&status=Active&ordering=-created_at
```

---

## ⚙️ What Was Created

### Backend Files Modified:

1. ✅ `models.py` → Enhanced Student model (27 fields)
2. ✅ `serializers.py` → StudentSerializer with all fields
3. ✅ `views.py` → StudentViewSet with CRUD operations
4. ✅ `urls.py` → Router configuration
5. ✅ `admin.py` → Django admin registration
6. ✅ `settings.py` → REST framework configuration
7. ✅ `requirements.txt` → Added django-filter

### Documentation Created:

1. 📄 `API_CRUD_ENDPOINTS.md` → Complete API reference
2. 📄 `CRUD_IMPLEMENTATION_GUIDE.md` → Full setup guide
3. 📄 `BACKEND_CHANGES_SUMMARY.md` → All changes listed
4. 📄 `QUICKSTART.md` → This file

---

## 📱 Frontend Integration

Once backend is running, your React `Students.tsx` page can call:

```typescript
const API = "http://localhost:8000/api";

// Fetch students
const students = await fetch(`${API}/students/`).then((r) => r.json());

// Create student
await fetch(`${API}/students/`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    student_id,
    first_name,
    last_name,
    email,
    program,
    year_level,
  }),
});

// Update student
await fetch(`${API}/students/${id}/`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ status: "Active" }),
});

// Delete student
await fetch(`${API}/students/${id}/`, { method: "DELETE" });
```

---

## 🐛 Troubleshooting

**Problem:** `ModuleNotFoundError: No module named 'rest_framework'`

```bash
pip install djangorestframework
```

**Problem:** `migrate: No changes detected`

```bash
python manage.py makemigrations adminreg
python manage.py migrate adminreg
```

**Problem:** CORS errors

- Ensure `http://localhost:5173` is in `CORS_ALLOWED_ORIGINS` in settings.py

**Problem:** `student_id already exists`

- Use a unique student_id when creating

---

## 📊 Database Schema

```
Student Table
├── id (PK, Auto)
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
├── created_at (Auto)
├── updated_at (Auto)
```

---

## ✅ Next Steps

1. **Run migrations** to create database tables
2. **Test API** at `http://localhost:8000/api/students/`
3. **Connect React frontend** to API endpoints
4. **Create other models** (Alumni, Grades, etc.) using same pattern
5. **Add authentication** for security
6. **Deploy** to production

---

## 📚 Full Documentation

For complete details, see:

- `API_CRUD_ENDPOINTS.md` - All endpoints with examples
- `CRUD_IMPLEMENTATION_GUIDE.md` - Full setup & integration guide
- `BACKEND_CHANGES_SUMMARY.md` - All file changes

---

## 📞 Support

For issues or questions:

1. Check `BACKEND_CHANGES_SUMMARY.md` for verification checklist
2. Review API response formats in `API_CRUD_ENDPOINTS.md`
3. Check Django logs for detailed error messages
