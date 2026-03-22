# CRUD Architecture Diagram

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (React)                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Students.tsx (Already has UI for all CRUD operations)  │   │
│  │  - List View                                             │   │
│  │  - Add/Edit Modal                                        │   │
│  │  - Delete Modal                                          │   │
│  │  - View Details Modal                                    │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓↑
                         HTTP Calls
                    (JSON Request/Response)
┌─────────────────────────────────────────────────────────────────┐
│                 Django REST API Endpoints                        │
│  ┌──────────┬──────────┬────────────┬────────────────────────┐  │
│  │   GET    │  POST    │ PUT/PATCH  │      DELETE            │  │
│  ├──────────┼──────────┼────────────┼────────────────────────┤  │
│  │ /students/ /students/ /students/{id}/ /students/{id}/     │  │
│  └──────────┴──────────┴────────────┴────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓↑
                         DRF Router
          (DefaultRouter handles URL routing)
┌─────────────────────────────────────────────────────────────────┐
│                  StudentViewSet (CRUD)                           │
│  ┌────────────┬──────────┬─────────────┬────────────────────┐   │
│  │ list()     │ create() │ retrieve()  │ update()           │   │
│  │ (GET)      │ (POST)   │ (GET)       │ (PUT/PATCH)        │   │
│  ├────────────┼──────────┼─────────────┼────────────────────┤   │
│  │ destroy()  │ Filters  │ Search      │ Ordering           │   │
│  │ (DELETE)   │ (3 types)│ (5 fields)  │ (3 fields)         │   │
│  └────────────┴──────────┴─────────────┴────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓↑
                       StudentSerializer
            (Converts Model ↔ JSON with validation)
┌─────────────────────────────────────────────────────────────────┐
│            Student Model (Django ORM)                            │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  19 Fields:                                              │    │
│  │  - id, student_id (UNIQUE), first_name, last_name       │    │
│  │  - email (UNIQUE), phone, gender, birth_date            │    │
│  │  - program, year_level, status                          │    │
│  │  - address, city, province, postal_code                 │    │
│  │  - document_submitted_date, contact                     │    │
│  │  - created_at, updated_at (auto)                        │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              ↓↑
                        Django ORM
┌─────────────────────────────────────────────────────────────────┐
│                    SQLite Database                               │
│  Table: adminreg_student (with all 19 columns)                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Request Flow Example

### Create (POST) Flow:

```
React Frontend
    ↓ POST /api/students/ (JSON body)
    ↓ Content-Type: application/json
    ↓
Django Router
    ↓ Match to StudentViewSet
    ↓
StudentViewSet.create()
    ↓ Deserialize JSON
    ↓
StudentSerializer (validation)
    ↓ Call model.save()
    ↓
Student Model
    ↓ Save to DB
    ↓
    ↓ Return serialized data
    ↓
Response 201 Created (JSON)
    ↓
React Frontend (setState with new student)
```

---

## CRUD Operations Mapping

```
┌─────────────────────────────────────────────────────────────────┐
│                        CRUD Operations                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  CREATE                                                           │
│  ├─ HTTP: POST                                                   │
│  ├─ Endpoint: /api/students/                                    │
│  ├─ ViewSet: create()                                           │
│  ├─ Response: 201 Created + new student object                 │
│  └─ Example: Add new student from form                          │
│                                                                   │
│  READ (List)                                                      │
│  ├─ HTTP: GET                                                    │
│  ├─ Endpoint: /api/students/                                    │
│  ├─ ViewSet: list()                                             │
│  ├─ Response: 200 OK + paginated list                           │
│  └─ Supports: Filtering, Search, Ordering                       │
│                                                                   │
│  READ (Single)                                                    │
│  ├─ HTTP: GET                                                    │
│  ├─ Endpoint: /api/students/{id}/                               │
│  ├─ ViewSet: retrieve()                                         │
│  ├─ Response: 200 OK + student object                           │
│  └─ Example: View details modal                                  │
│                                                                   │
│  UPDATE (Full)                                                    │
│  ├─ HTTP: PUT                                                    │
│  ├─ Endpoint: /api/students/{id}/                               │
│  ├─ ViewSet: update()                                           │
│  ├─ Response: 200 OK + updated student                          │
│  └─ Requires: ALL fields in request body                         │
│                                                                   │
│  UPDATE (Partial)                                                 │
│  ├─ HTTP: PATCH                                                  │
│  ├─ Endpoint: /api/students/{id}/                               │
│  ├─ ViewSet: partial_update()                                   │
│  ├─ Response: 200 OK + updated student                          │
│  └─ Requires: ONLY fields to update                              │
│                                                                   │
│  DELETE                                                           │
│  ├─ HTTP: DELETE                                                 │
│  ├─ Endpoint: /api/students/{id}/                               │
│  ├─ ViewSet: destroy()                                          │
│  ├─ Response: 204 No Content                                    │
│  └─ Example: Confirm delete modal                                │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagram

```
┌──────────────────────────────────────────────────────────────────┐
│                    Frontend Event Triggered                       │
│  (User clicks Add, Edit, View, or Delete button)                 │
└──────────────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────────────────────────────────────────────────────┐
│              React Component State Updates                        │
│  (Modal opens with form data or confirmation)                    │
└──────────────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────────────────────────────────────────────────────┐
│                  User Enters/Confirms Data                       │
│  (Fills form or clicks delete confirmation)                      │
└──────────────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────────────────────────────────────────────────────┐
│              Fetch API Call Constructed                          │
│  Method: POST/GET/PUT/PATCH/DELETE                              │
│  URL: /api/students/ or /api/students/{id}/                     │
│  Body: JSON (if POST/PUT/PATCH)                                 │
└──────────────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────────────────────────────────────────────────────┐
│              Request Sent Over HTTP                              │
│  CORS check passes (localhost:5173 → localhost:8000)            │
└──────────────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────────────────────────────────────────────────────┐
│         Django Receives Request at URLconf                       │
│  Router maps pattern → StudentViewSet method                     │
└──────────────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────────────────────────────────────────────────────┐
│        ViewSet Method Executes (create/retrieve/etc)            │
│  1. Deserialize request data                                     │
│  2. Validate using StudentSerializer                             │
│  3. Execute appropriate action on Model                          │
└──────────────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────────────────────────────────────────────────────┐
│          Save/Retrieve from Database (SQLite)                    │
│  INSERT / SELECT / UPDATE / DELETE SQL query                     │
└──────────────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────────────────────────────────────────────────────┐
│        Serialize Result Back to JSON                             │
│  Using StudentSerializer.to_representation()                     │
└──────────────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────────────────────────────────────────────────────┐
│      HTTP Response Sent to Frontend                              │
│  Status: 200/201/204 (success) or 400/404/500 (error)          │
│  Body: JSON object or list (if not 204)                         │
└──────────────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────────────────────────────────────────────────────┐
│            Frontend Receives Response                            │
│  1. Check status code                                            │
│  2. Parse JSON                                                   │
│  3. Update component state                                       │
└──────────────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────────────────────────────────────────────────────┐
│           React Re-renders Component                             │
│  Students list updated with new/updated/deleted data             │
└──────────────────────────────────────────────────────────────────┘
```

---

## Filter & Search Architecture

```
Query String (URL)
    ↓
GET /api/students/?
    ├─ search=Kenneth
    ├─ program=College
    ├─ year_level=2nd%20Year
    ├─ status=Active
    ├─ ordering=-created_at
    └─ page=1
    ↓
DRF Filters Applied In Order:
    ↓
1. SearchFilter
    ├─ Searches: student_id, first_name, last_name, email, phone
    └─ Result: Matching students only
    ↓
2. DjangoFilterBackend
    ├─ Filters: program, year_level, status
    └─ Result: Further filtered students
    ↓
3. OrderingFilter
    ├─ Orders by: created_at, student_id, first_name
    └─ Result: Sorted list
    ↓
4. Pagination
    ├─ Groups: 20 per page
    └─ Result: Paginated response

Final Response:
{
  "count": 4,           // Total matching records
  "next": null,         // Link to next page
  "previous": null,     // Link to previous page
  "results": [...]      // 20 items max
}
```

---

## Model Relationships

```
Student Model
├── Primary Key: id
├── Unique Keys: student_id, email
├── Status Enum: Complete, Incomplete, Active, Inactive, Graduated, Transferred
├── Gender Enum: M, F, Other
├── Indexed Fields: status, program, year_level, created_at, student_id
└── Timestamps: created_at, updated_at

Relationships (Future):
├── EnrollmentRecord (1:many) - One student has many enrollments
├── GradeEntry (1:many) - One student has many grades
├── EnrollmentApplication (1:many) - One student submits many applications
└── AlumniProfile (1:1) - One student has one alumni record (optional)
```

---

## File Structure

```
backend/
├── admin_side/
│   ├── admin_side/
│   │   ├── settings.py ⭐ (Django config, REST_FRAMEWORK settings)
│   │   ├── urls.py (Main URL routing)
│   │   ├── wsgi.py
│   │   └── asgi.py
│   │
│   ├── adminreg/
│   │   ├── models.py ⭐ (Student model with 19 fields)
│   │   ├── serializers.py ⭐ (StudentSerializer)
│   │   ├── views.py ⭐ (StudentViewSet - CRUD logic)
│   │   ├── urls.py ⭐ (Router configuration)
│   │   ├── admin.py ⭐ (Django admin setup)
│   │   └── migrations/ (Database version control)
│   │
│   ├── manage.py (Django CLI)
│   ├── db.sqlite3 (Database)
│   └── requirements.txt ⭐
│
├── API_CRUD_ENDPOINTS.md ⭐ (Complete API docs)
├── CRUD_IMPLEMENTATION_GUIDE.md ⭐ (Setup guide)
├── BACKEND_CHANGES_SUMMARY.md ⭐ (All changes)
└── QUICKSTART.md ⭐ (Quick start)
```

⭐ = Modified/Created in this implementation
