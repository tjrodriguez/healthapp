# Healthcare Appointment Management System

## 🏥 Project Overview

A full-stack Healthcare Appointment Management System built with Laravel API + React SPA, using Laravel Mix and role-based access control.

## ✅ Current Implementation Status

### Backend (Implemented)
- ✅ MySQL schema with migrations for users, doctors, patients, schedules, appointments, specializations, tokens, and archive metadata
- ✅ Eloquent models with relationships
- ✅ Laravel Sanctum authentication
- ✅ Role middleware (`check.role`) and protected route groups
- ✅ API controllers in place and actively used:
  - `AuthController`
  - `DoctorController`
  - `PatientController`
  - `AppointmentController`
  - `DoctorScheduleController`
  - `AdminController`
  - `SpecializationController`

### Frontend (Implemented)
- ✅ React app bootstrapped with protected routing and role-based access
- ✅ Axios API client with request/response interceptors
- ✅ Auth flow (login/register)
- ✅ Patient dashboard with booking/profile tabs
- ✅ Doctor dashboard with modular tabs (overview, patient records, reports, archive)
- ✅ Admin dashboard with modular tabs (dashboard, users, doctors, specializations, appointments, archive, activity logs, reports)
- ✅ Shared healthcare UI component library and SCSS design system
- ✅ Dashboard tab modular architecture with per-tab JS/SCSS modules

---

## 📁 Core Data Model

### Users
- `id, name, email, password, role`
- `phone, address, date_of_birth, gender, profile_image`

### Doctors
- `user_id, specialization_id`
- `license_number, years_of_experience, qualifications`
- `consultation_fee, consultation_duration, bio, is_available`

### Patients
- `user_id, blood_group`
- `medical_history, allergies`
- `emergency_contact_name, emergency_contact_phone`

### Appointments
- `patient_id, doctor_id`
- `appointment_date, appointment_time`
- `status` (`pending, confirmed, completed, cancelled, rescheduled`)
- `reason, notes, prescription, diagnosis`
- archive fields supported for admin/doctor workflows

### Doctor Schedules
- `doctor_id, day_of_week`
- `start_time, end_time, is_available`

### Specializations
- `name, description`

---

## 🔌 API Endpoints (Actual)

### Public
```bash
POST /api/register
POST /api/login
GET  /api/specializations
GET  /api/doctors
GET  /api/doctors/{id}
GET  /api/doctors/{id}/availability
```

### Authenticated Common
```bash
POST /api/logout
GET  /api/user
```

### Patient
```bash
GET    /api/patient/dashboard
GET    /api/patient/appointments
POST   /api/patient/appointments/book
GET    /api/patient/appointments/{id}
PUT    /api/patient/appointments/{id}
DELETE /api/patient/appointments/{id}
PUT    /api/patient/profile
```

### Doctor
```bash
GET  /api/doctor/dashboard
GET  /api/doctor/appointments
PUT  /api/doctor/appointments/{id}/status
PUT  /api/doctor/appointments/{id}/archive
PUT  /api/doctor/profile
```

### Doctor Schedules
```bash
GET    /api/doctor-schedules
POST   /api/doctor-schedules
GET    /api/doctor-schedules/{id}
PUT    /api/doctor-schedules/{id}
DELETE /api/doctor-schedules/{id}
```

### Admin
```bash
GET    /api/admin/dashboard
GET    /api/admin/users
POST   /api/admin/users
PUT    /api/admin/users/{id}
DELETE /api/admin/users/{id}
GET    /api/admin/appointments
PUT    /api/admin/appointments/{id}/archive
PUT    /api/admin/appointments/{id}/unarchive
PUT    /api/admin/appointments/{id}/approve
GET    /api/admin/reports
POST   /api/admin/specializations
PUT    /api/admin/specializations/{id}
DELETE /api/admin/specializations/{id}
```

---

## 🧭 Frontend Route Map (Current)

### Public
- `/login`
- `/register`

### Patient
- `/patient/dashboard`
- `/patient/setup`
- `/patient/book-appointment`

### Doctor
- `/doctor/dashboard`
- `/doctor/schedule`
- `/doctor/archive`

### Admin
- `/admin/dashboard`
- `/admin/archive`

---

## 📊 Feature Progress Snapshot

### Patient
- ✅ Authentication
- ✅ Dashboard overview
- ✅ Appointment booking
- ✅ Profile update
- ✅ Appointment list/history visibility in dashboard flows
- ⏳ Advanced medical records/prescription expansion

### Doctor
- ✅ Authentication
- ✅ Dashboard + patient records + reports
- ✅ Appointment status updates
- ✅ Schedule management
- ✅ Archive workflow
- ⏳ Extended prescription/diagnosis authoring UX

### Admin
- ✅ Dashboard statistics + priority actions
- ✅ User CRUD
- ✅ Appointment monitoring + archive/unarchive
- ✅ Specialization management
- ✅ Reports/analytics UI
- ✅ Activity logs section
- ⏳ Additional deep system settings workflows

---

## 🔒 Security & Quality Checklist

- ✅ Sanctum auth
- ✅ Role-based authorization
- ✅ Password hashing
- ⏳ CORS hardening for deployment domains
- ⏳ API rate limiting policy review
- ⏳ Broader backend validation coverage audit
- ⏳ Automated test coverage expansion

---

## 🧪 Useful Commands

```bash
# API route verification
php artisan route:list --path=api

# Refresh DB with seed data
php artisan migrate:fresh --seed

# Build frontend assets
npm run dev

# Run backend tests
php artisan test

# Start local app
php artisan serve
```

---

## 🌐 Local Access

- Frontend/App: `http://localhost:8000`
- API Base: `http://localhost:8000/api`

---

## 🚀 Recommended Next Work (Real Remaining Gaps)

1. Add/refresh seeders for realistic doctor/patient/schedule datasets
2. Add feature tests for role-based API protections and archive flows
3. Finalize production CORS + Sanctum session/token strategy
4. Expand medical records authoring (doctor) and records viewing (patient)
5. Add API docs (Swagger/OpenAPI) for team onboarding

---

## Current Summary

✅ **Core backend + frontend dashboards are implemented and integrated.**

The project is now in a refinement phase (testing, security hardening, documentation depth, and advanced workflows), not a greenfield implementation phase.
