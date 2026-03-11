# Healthcare Appointment System - API Endpoints Reference

## Authentication Endpoints

### Register
```http
POST /api/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "password_confirmation": "password123",
  "role": "patient",
  "phone": "1234567890",
  "date_of_birth": "1990-01-01",
  "gender": "male"
}
```

### Login
```http
POST /api/login
Content-Type: application/json

{
  "email": "admin@healthapp.com",
  "password": "password"
}

Response:
{
  "success": true,
  "token": "1|xxxxx",
  "user": { ... }
}
```

### Logout
```http
POST /api/logout
Authorization: Bearer {token}
```

## Public Endpoints

### Get All Specializations
```http
GET /api/specializations
```

### Get Doctors List
```http
GET /api/doctors?specialization_id=1&search=john
```

### Get Doctor Details
```http
GET /api/doctors/{id}
```

## Patient Endpoints
**Prefix:** `/api/patient`
**Middleware:** auth:sanctum, role:patient

### Dashboard
```http
GET /api/patient/dashboard
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": {
    "patient": { ... },
    "stats": {
      "total_appointments": 10,
      "pending_appointments": 2,
      "confirmed_appointments": 3,
      "completed_appointments": 5
    }
  }
}
```

### Get Patient Appointments
```http
GET /api/patient/appointments?status=pending
Authorization: Bearer {token}
```

### Book Appointment
```http
POST /api/patient/appointments
Authorization: Bearer {token}
Content-Type: application/json

{
  "doctor_id": 1,
  "appointment_date": "2026-03-15",
  "time": "10:00",
  "reason": "Regular checkup"
}
```

### Update Appointment
```http
PUT /api/patient/appointments/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "cancelled"
}
```

### Delete Appointment
```http
DELETE /api/patient/appointments/{id}
Authorization: Bearer {token}
```

### Get Profile
```http
GET /api/patient/profile
Authorization: Bearer {token}
```

### Update Profile
```http
PUT /api/patient/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "emergency_contact": "555-1234",
  "blood_group": "O+",
  "allergies": "Penicillin",
  "medical_history": "..."
}
```

## Doctor Endpoints
**Prefix:** `/api/doctor`
**Middleware:** auth:sanctum, role:doctor

### Dashboard
```http
GET /api/doctor/dashboard
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": {
    "doctor": { ... },
    "stats": {
      "total_appointments": 50,
      "today_appointments": 5,
      "pending_appointments": 10,
      "confirmed_appointments": 8
    }
  }
}
```

### Get Doctor Appointments
```http
GET /api/doctor/appointments?status=pending&date=2026-03-15
Authorization: Bearer {token}
```

### Update Appointment Status
```http
PUT /api/doctor/appointments/{id}/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "confirmed",
  "notes": "Please arrive 10 minutes early",
  "diagnosis": "Common cold",
  "prescription": "Take rest and plenty of fluids"
}
```

### Update Profile
```http
PUT /api/doctor/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "specialization_id": 1,
  "consultation_fee": 1500,
  "consultation_duration": 30,
  "bio": "Experienced cardiologist...",
  "is_available": true
}
```

## Doctor Schedule Endpoints
**Prefix:** `/api/doctor-schedules`
**Middleware:** auth:sanctum, role:doctor

### Get Schedules
```http
GET /api/doctor-schedules
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": [
    {
      "id": 1,
      "day_of_week": "Monday",
      "start_time": "09:00",
      "end_time": "17:00",
      "is_available": true
    }
  ]
}
```

### Create Schedule
```http
POST /api/doctor-schedules
Authorization: Bearer {token}
Content-Type: application/json

{
  "day_of_week": "Monday",
  "start_time": "09:00",
  "end_time": "17:00",
  "is_available": true
}
```

### Update Schedule
```http
PUT /api/doctor-schedules/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "start_time": "10:00",
  "end_time": "18:00"
}
```

### Delete Schedule
```http
DELETE /api/doctor-schedules/{id}
Authorization: Bearer {token}
```

## Admin Endpoints
**Prefix:** `/api/admin`
**Middleware:** auth:sanctum, role:admin

### Dashboard
```http
GET /api/admin/dashboard
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": {
    "stats": {
      "total_users": 100,
      "total_patients": 70,
      "total_doctors": 25,
      "total_appointments": 500,
      "pending_appointments": 50,
      "confirmed_appointments": 200,
      "completed_appointments": 200,
      "cancelled_appointments": 50,
      "today_appointments": 15,
      "total_specializations": 10
    },
    "recent_appointments": [ ... ],
    "appointment_trends": [ ... ]
  }
}
```

### Get All Users
```http
GET /api/admin/users?role=patient&search=john&per_page=20
Authorization: Bearer {token}
```

### Create User
```http
POST /api/admin/users
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Dr. Smith",
  "email": "smith@hospital.com",
  "password": "password123",
  "role": "doctor",
  "phone": "555-1234",
  "specialization_id": 1,
  "license_number": "MED12345",
  "years_of_experience": 10,
  "consultation_fee": 2000
}
```

### Update User
```http
PUT /api/admin/users/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Dr. Smith Updated",
  "phone": "555-5678",
  "is_active": true
}
```

### Delete User
```http
DELETE /api/admin/users/{id}
Authorization: Bearer {token}
```

### Get All Appointments
```http
GET /api/admin/appointments?status=pending&from_date=2026-03-01&to_date=2026-03-31&doctor_id=1&per_page=20
Authorization: Bearer {token}
```

### Get Reports
```http
# Overview Report
GET /api/admin/reports?type=overview
Authorization: Bearer {token}

# Appointment Report
GET /api/admin/reports?type=appointments&from_date=2026-03-01&to_date=2026-03-31
Authorization: Bearer {token}

# Doctor Performance Report
GET /api/admin/reports?type=doctors
Authorization: Bearer {token}

# Patient Statistics
GET /api/admin/reports?type=patients
Authorization: Bearer {token}

# Revenue Report
GET /api/admin/reports?type=revenue&from_date=2026-03-01&to_date=2026-03-31
Authorization: Bearer {token}
```

### Specialization Management

```http
# Create Specialization
POST /api/admin/specializations
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Neurology",
  "description": "Brain and nervous system specialists"
}

# Update Specialization
PUT /api/admin/specializations/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Neurology Updated",
  "description": "Updated description"
}

# Delete Specialization
DELETE /api/admin/specializations/{id}
Authorization: Bearer {token}
```

## Error Responses

### Validation Error (422)
```json
{
  "success": false,
  "errors": {
    "email": ["The email field is required."],
    "password": ["The password must be at least 8 characters."]
  }
}
```

### Authentication Error (401)
```json
{
  "success": false,
  "message": "Unauthenticated."
}
```

### Authorization Error (403)
```json
{
  "success": false,
  "message": "Unauthorized access."
}
```

### Not Found Error (404)
```json
{
  "success": false,
  "message": "Resource not found."
}
```

### Server Error (500)
```json
{
  "success": false,
  "message": "Internal server error.",
  "error": "Error details..."
}
```

## Request Headers

All authenticated requests require:
```
Authorization: Bearer {token}
Content-Type: application/json
Accept: application/json
```

## Rate Limiting

- Public endpoints: 60 requests/minute
- Authenticated endpoints: 120 requests/minute

## Notes

1. All dates should be in `YYYY-MM-DD` format
2. All times should be in `HH:MM` format (24-hour)
3. Tokens are returned on successful login
4. Include token in Authorization header for protected routes
5. Role-based access is enforced on all endpoints
6. Pagination is available on list endpoints using `per_page` parameter

## Testing with Postman/cURL

### Example cURL Login
```bash
curl -X POST http://127.0.0.1:8000/api/login \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "email": "admin@healthapp.com",
    "password": "password"
  }'
```

### Example cURL with Token
```bash
curl -X GET http://127.0.0.1:8000/api/patient/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Accept: application/json"
```

## Environment Variables

Make sure these are set in your `.env` file:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=healthapp
DB_USERNAME=root
DB_PASSWORD=

SANCTUM_STATEFUL_DOMAINS=localhost,127.0.0.1
SESSION_DRIVER=cookie
```
