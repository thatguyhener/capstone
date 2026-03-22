# Student CRUD API Endpoints

## Base URL

```
http://localhost:8000/api/
```

## Available Endpoints

### 1. List All Students

- **Method:** `GET`
- **Endpoint:** `/students/`
- **Description:** Get all students with pagination (20 per page)
- **Query Parameters:**
  - `page` - Page number (default: 1)
  - `search` - Search by student_id, first_name, last_name, email, phone
  - `program` - Filter by program
  - `year_level` - Filter by year level
  - `status` - Filter by status
  - `ordering` - Order by: created_at, student_id, first_name (prefix with `-` for descending)

**Example Request:**

```bash
GET /students/?page=1&program=College&status=Active
GET /students/?search=Kenneth
GET /students/?ordering=-created_at
```

**Example Response:**

```json
{
  "count": 4,
  "next": null,
  "previous": null,
  "results": [
    {
      "id": 1,
      "student_id": "20208678",
      "first_name": "Kenneth",
      "middle_name": "Lyle",
      "last_name": "Sohot",
      "full_name": "Kenneth Lyle Sohot",
      "email": "kenneth.sohot@email.com",
      "phone": "0956-548-5863",
      "birth_date": null,
      "gender": "M",
      "program": "SHS",
      "year_level": "G11",
      "address": "123 Main St, Bacoor, Cavite",
      "city": "Bacoor",
      "province": "Cavite",
      "postal_code": "4102",
      "contact": "0956-548-5863",
      "status": "Complete",
      "document_submitted_date": "2026-05-17",
      "created_at": "2026-03-22T10:30:00Z",
      "updated_at": "2026-03-22T10:30:00Z"
    }
  ]
}
```

---

### 2. Create New Student

- **Method:** `POST`
- **Endpoint:** `/students/`
- **Description:** Add a new student to the system
- **Required Fields:**
  - `student_id` (unique)
  - `first_name`
  - `last_name`
  - `email` (unique)
  - `program`
  - `year_level`

**Example Request:**

```json
POST /students/
Content-Type: application/json

{
  "student_id": "20206789",
  "first_name": "John",
  "middle_name": "Michael",
  "last_name": "Doe",
  "email": "john.doe@email.com",
  "phone": "0956-123-4567",
  "gender": "M",
  "program": "College",
  "year_level": "2nd Year",
  "address": "456 Oak Ave, Bacoor, Cavite",
  "city": "Bacoor",
  "province": "Cavite",
  "postal_code": "4102",
  "contact": "0956-123-4567",
  "status": "Active",
  "document_submitted_date": "2026-03-20"
}
```

**Example Response (201 Created):**

```json
{
  "id": 5,
  "student_id": "20206789",
  "first_name": "John",
  "middle_name": "Michael",
  "last_name": "Doe",
  "full_name": "John Michael Doe",
  "email": "john.doe@email.com",
  "phone": "0956-123-4567",
  "birth_date": null,
  "gender": "M",
  "program": "College",
  "year_level": "2nd Year",
  "address": "456 Oak Ave, Bacoor, Cavite",
  "city": "Bacoor",
  "province": "Cavite",
  "postal_code": "4102",
  "contact": "0956-123-4567",
  "status": "Active",
  "document_submitted_date": "2026-03-20",
  "created_at": "2026-03-22T11:00:00Z",
  "updated_at": "2026-03-22T11:00:00Z"
}
```

---

### 3. Retrieve Single Student

- **Method:** `GET`
- **Endpoint:** `/students/{id}/`
- **Description:** Get details of a specific student by ID
- **URL Parameters:**
  - `id` - Student's database ID (not student_id)

**Example Request:**

```bash
GET /students/1/
```

**Example Response (200 OK):**

```json
{
  "id": 1,
  "student_id": "20208678",
  "first_name": "Kenneth",
  "middle_name": "Lyle",
  "last_name": "Sohot",
  "full_name": "Kenneth Lyle Sohot",
  "email": "kenneth.sohot@email.com",
  "phone": "0956-548-5863",
  "birth_date": null,
  "gender": "M",
  "program": "SHS",
  "year_level": "G11",
  "address": "123 Main St, Bacoor, Cavite",
  "city": "Bacoor",
  "province": "Cavite",
  "postal_code": "4102",
  "contact": "0956-548-5863",
  "status": "Complete",
  "document_submitted_date": "2026-05-17",
  "created_at": "2026-03-22T10:30:00Z",
  "updated_at": "2026-03-22T10:30:00Z"
}
```

---

### 4. Update Student (Full Update)

- **Method:** `PUT`
- **Endpoint:** `/students/{id}/`
- **Description:** Replace all fields of a student (send all fields)
- **URL Parameters:**
  - `id` - Student's database ID

**Example Request:**

```json
PUT /students/1/
Content-Type: application/json

{
  "student_id": "20208678",
  "first_name": "Kenneth",
  "middle_name": "Lyle",
  "last_name": "Sohot",
  "email": "kenneth.sohot@email.com",
  "phone": "0956-548-5863",
  "gender": "M",
  "program": "College",
  "year_level": "2nd Year",
  "address": "123 Main St, Bacoor, Cavite",
  "city": "Bacoor",
  "province": "Cavite",
  "postal_code": "4102",
  "contact": "0956-548-5863",
  "status": "Active",
  "document_submitted_date": "2026-05-17"
}
```

**Example Response (200 OK):**

```json
{
  "id": 1,
  "student_id": "20208678",
  "first_name": "Kenneth",
  "middle_name": "Lyle",
  "last_name": "Sohot",
  "full_name": "Kenneth Lyle Sohot",
  "email": "kenneth.sohot@email.com",
  "phone": "0956-548-5863",
  "birth_date": null,
  "gender": "M",
  "program": "College",
  "year_level": "2nd Year",
  "address": "123 Main St, Bacoor, Cavite",
  "city": "Bacoor",
  "province": "Cavite",
  "postal_code": "4102",
  "contact": "0956-548-5863",
  "status": "Active",
  "document_submitted_date": "2026-05-17",
  "created_at": "2026-03-22T10:30:00Z",
  "updated_at": "2026-03-22T11:30:00Z"
}
```

---

### 5. Partial Update Student

- **Method:** `PATCH`
- **Endpoint:** `/students/{id}/`
- **Description:** Update specific fields of a student (send only fields to update)
- **URL Parameters:**
  - `id` - Student's database ID

**Example Request (Update status only):**

```json
PATCH /students/1/
Content-Type: application/json

{
  "status": "Graduated"
}
```

**Example Response (200 OK):**

```json
{
  "id": 1,
  "student_id": "20208678",
  "first_name": "Kenneth",
  "middle_name": "Lyle",
  "last_name": "Sohot",
  "full_name": "Kenneth Lyle Sohot",
  "email": "kenneth.sohot@email.com",
  "phone": "0956-548-5863",
  "birth_date": null,
  "gender": "M",
  "program": "SHS",
  "year_level": "G11",
  "address": "123 Main St, Bacoor, Cavite",
  "city": "Bacoor",
  "province": "Cavite",
  "postal_code": "4102",
  "contact": "0956-548-5863",
  "status": "Graduated",
  "document_submitted_date": "2026-05-17",
  "created_at": "2026-03-22T10:30:00Z",
  "updated_at": "2026-03-22T11:30:00Z"
}
```

---

### 6. Delete Student

- **Method:** `DELETE`
- **Endpoint:** `/students/{id}/`
- **Description:** Remove a student from the system
- **URL Parameters:**
  - `id` - Student's database ID

**Example Request:**

```bash
DELETE /students/1/
```

**Example Response (204 No Content):**

```
(empty body)
```

---

## Status Codes

| Code | Meaning                                           |
| ---- | ------------------------------------------------- |
| 200  | OK - Request successful                           |
| 201  | Created - Resource created successfully           |
| 204  | No Content - Request successful, no body returned |
| 400  | Bad Request - Invalid data                        |
| 404  | Not Found - Resource doesn't exist                |
| 409  | Conflict - Duplicate student_id or email          |
| 500  | Server Error                                      |

---

## Available Filters & Search

### Filter by Program

```bash
GET /students/?program=College
GET /students/?program=SHS
```

### Filter by Year Level

```bash
GET /students/?year_level=2nd%20Year
GET /students/?year_level=G11
```

### Filter by Status

```bash
GET /students/?status=Active
GET /students/?status=Complete
GET /students/?status=Graduated
GET /students/?status=Inactive
GET /students/?status=Transferred
GET /students/?status=Incomplete
```

### Search Across Fields

```bash
GET /students/?search=Kenneth
GET /students/?search=kenneth.sohot@email.com
GET /students/?search=20208678
```

### Order Results

```bash
GET /students/?ordering=created_at          # Oldest first
GET /students/?ordering=-created_at         # Newest first
GET /students/?ordering=student_id
GET /students/?ordering=-student_id
GET /students/?ordering=first_name
GET /students/?ordering=-first_name
```

### Combine Filters

```bash
GET /students/?program=College&status=Active&ordering=-created_at
GET /students/?search=Kenneth&program=SHS
GET /students/?year_level=2nd%20Year&program=College&page=1
```

---

## Migration & Setup

1. **Install dependencies:**

   ```bash
   pip install -r requirements.txt
   ```

2. **Create migrations:**

   ```bash
   python manage.py makemigrations
   ```

3. **Apply migrations:**

   ```bash
   python manage.py migrate
   ```

4. **Run development server:**

   ```bash
   python manage.py runserver
   ```

5. **Test endpoints** at: `http://localhost:8000/api/students/`

---

## Field Reference

| Field                   | Type     | Required  | Notes                                                          |
| ----------------------- | -------- | --------- | -------------------------------------------------------------- |
| id                      | Integer  | No (auto) | Database ID, read-only                                         |
| student_id              | String   | Yes       | Unique student number                                          |
| first_name              | String   | Yes       | Student's first name                                           |
| middle_name             | String   | No        | Middle name                                                    |
| last_name               | String   | Yes       | Student's last name                                            |
| email                   | String   | Yes       | Unique email address                                           |
| phone                   | String   | No        | Contact phone number                                           |
| birth_date              | Date     | No        | Date of birth (YYYY-MM-DD)                                     |
| gender                  | String   | No        | Choices: M, F, Other                                           |
| program                 | String   | Yes       | Program/Course                                                 |
| year_level              | String   | Yes       | Academic level                                                 |
| address                 | String   | No        | Street address                                                 |
| city                    | String   | No        | City                                                           |
| province                | String   | No        | Province/State                                                 |
| postal_code             | String   | No        | ZIP/Postal code                                                |
| contact                 | String   | No        | Alternative contact                                            |
| status                  | String   | No        | Complete, Incomplete, Active, Inactive, Graduated, Transferred |
| document_submitted_date | Date     | No        | Document submission date (YYYY-MM-DD)                          |
| created_at              | DateTime | No (auto) | Creation timestamp, read-only                                  |
| updated_at              | DateTime | No (auto) | Last update timestamp, read-only                               |
