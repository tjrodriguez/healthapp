# Healthcare Appointment Management System

Role-based healthcare scheduling platform built with Laravel API + React SPA.

## Stack
- Backend: Laravel + Sanctum + MySQL
- Frontend: React 18 + React Router + Axios
- Styling: SCSS component system (BEM-based)
- Build: Laravel Mix

## Current Capabilities
- Authentication and role-based access (`admin`, `doctor`, `patient`)
- Patient flows: dashboard, booking, profile management
- Doctor flows: dashboard, schedule management, archive, reports, patient records
- Admin flows: dashboard, users CRUD, appointments, archive/unarchive, reports, specializations
- Modular dashboard tab architecture (`resources/js/components/*/tabs`)

## Quick Start

### Prerequisites
- PHP 8.2+
- Composer
- Node.js 18+
- MySQL

### Install
```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
```

### Configure DB
Set database credentials in `.env`, then run:
```bash
php artisan migrate
php artisan db:seed
```

### Run app
```bash
# terminal 1
php artisan serve

# terminal 2
npm run dev
```

- App URL: `http://localhost:8000`
- API base: `http://localhost:8000/api`

## API Highlights

### Public
- `POST /api/register`
- `POST /api/login`
- `GET /api/specializations`
- `GET /api/doctors`
- `GET /api/doctors/{id}`
- `GET /api/doctors/{id}/availability`

### Patient
- `GET /api/patient/dashboard`
- `GET /api/patient/appointments`
- `POST /api/patient/appointments/book`
- `PUT /api/patient/profile`

### Doctor
- `GET /api/doctor/dashboard`
- `GET /api/doctor/appointments`
- `PUT /api/doctor/appointments/{id}/status`
- `PUT /api/doctor/appointments/{id}/archive`
- `PUT /api/doctor/profile`

### Admin
- `GET /api/admin/dashboard`
- `GET/POST/PUT/DELETE /api/admin/users`
- `GET /api/admin/appointments`
- `PUT /api/admin/appointments/{id}/archive`
- `PUT /api/admin/appointments/{id}/unarchive`
- `GET /api/admin/reports`
- `POST/PUT/DELETE /api/admin/specializations`

## Frontend Routes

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

## Project Docs
- [PROJECT_GUIDE.md](PROJECT_GUIDE.md) — current implementation status and next work
- [API_ENDPOINTS.md](API_ENDPOINTS.md) — API reference
- [SYSTEM_REQUIREMENTS.md](SYSTEM_REQUIREMENTS.md) — requirements baseline
- [QUICKSTART.md](QUICKSTART.md) — UI component library quick usage
- [COMPONENT_LIBRARY.md](COMPONENT_LIBRARY.md) — component details

## Useful Commands
```bash
php artisan route:list --path=api
php artisan test
npm run dev
npm run production
```
