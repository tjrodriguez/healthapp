# Healthcare Appointment Management System

## 🏥 Project Overview

A complete Healthcare Appointment Management System built with Laravel 12 (Backend API) and React 18 (Frontend) using Laravel Mix.

## ✅ Completed Setup

### Database & Models
- ✅ MySQL database configuration (Laragon)
- ✅ All migrations created and run successfully:
  - Users (with roles: admin, doctor, patient)
  - Specializations
 - Doctors
  - Patients
  - Doctor Schedules
  - Appointments
- ✅ All models created with relationships
- ✅ Laravel Sanctum installed for API authentication

### Backend Structure
- ✅ API routes defined (`routes/api.php`)
- ✅ Role-based middleware (`CheckRole`)
- ✅ AuthController implemented (register/login/logout)
- ✅ Controllers created:
  - AuthController
  - DoctorController 
  - PatientController
  - AppointmentController
  - DoctorScheduleController
  - AdminController
  - SpecializationController

## 📁 Database Structure

### Users Table
- id, name, email, password
- role (admin/doctor/patient)
- phone, address, date_of_birth, gender
- profile_image

### Doctors Table (extends User)
- user_id, specialization_id
- license_number, years_of_experience
- qualifications, consultation_fee
- consultation_duration, bio, is_available

### Patients Table (extends User)
- user_id, blood_group
- medical_history, allergies
- emergency_contact_name, emergency_contact_phone

### Appointments Table
- patient_id, doctor_id
- appointment_date, appointment_time
- status (pending/confirmed/completed/cancelled/rescheduled)
- reason, notes, prescription, diagnosis

### Doctor Schedules Table
- doctor_id, day_of_week
- start_time, end_time, is_available

### Specializations Table
- name, description

## 🔌 API Endpoints

### Public Endpoints
```
POST /api/register          - Register new user (patient/doctor)
POST /api/login             - Login
GET  /api/specializations   - List all specializations  
GET  /api/doctors           - List all doctors
GET  /api/doctors/{id}      - Get doctor details
```

### Protected Endpoints (Patient)
```
GET  /api/patient/dashboard              - Patient dashboard stats
GET  /api/patient/appointments           - Patient's appointments
POST /api/patient/appointments/book      - Book appointment
PUT  /api/patient/profile                - Update profile
```

### Protected Endpoints (Doctor)
```
GET  /api/doctor/dashboard               - Doctor dashboard stats
GET  /api/doctor/appointments            - Doctor's appointments
PUT  /api/doctor/appointments/{id}/status - Update appointment status
GET  /api/doctor-schedules               - Get schedules
POST /api/doctor-schedules               - Create schedule
PUT  /api/doctor-schedules/{id}          - Update schedule
DELETE /api/doctor-schedules/{id}        - Delete schedule
PUT  /api/doctor/profile                 - Update profile
```

### Protected Endpoints (Admin)
```
GET    /api/admin/dashboard              - Admin dashboard stats
GET    /api/admin/users                  - List all users
GET    /api/admin/appointments           - List all appointments
GET    /api/admin/reports                - Generate reports
PUT    /api/admin/users/{id}             - Update user
DELETE /api/admin/users/{id}             - Delete user
PUT    /api/admin/appointments/{id}/approve - Approve appointment
POST   /api/admin/specializations        - Create specialization
PUT    /api/admin/specializations/{id}   - Update specialization
DELETE /api/admin/specializations/{id}   - Delete specialization
```

## 🚀 Next Steps

### 1. Seed Initial Data
Run these commands to populate initial data:
```bash
php artisan db:seed
```

### 2. Implement Remaining Controllers
Complete the logic in:
- `app/Http/Controllers/API/DoctorController.php`
- `app/Http/Controllers/API/PatientController.php`
- `app/Http/Controllers/API/AppointmentController.php`
- `app/Http/Controllers/API/DoctorScheduleController.php`
- `app/Http/Controllers/API/AdminController.php`
- `app/Http/Controllers/API/SpecializationController.php`

### 3. Build React Frontend
Create these components in `resources/js/components/`:

#### Auth Components
- `Login.jsx` - Login form
- `Register.jsx` - Registration form
- `RegisterDoctor.jsx` - Doctor registration
- `RegisterPatient.jsx` - Patient registration

#### Patient Components
- `PatientDashboard.jsx` - Dashboard overview
- `BookAppointment.jsx` - Appointment booking form
- `AppointmentList.jsx` - List of appointments
- `DoctorsList.jsx` - Browse available doctors
- `AppointmentHistory.jsx` - Past appointments

#### Doctor Components
- `DoctorDashboard.jsx` - Dashboard overview
- `DoctorAppointments.jsx` - Manage appointments
- `DoctorSchedule.jsx` - Manage schedules
- `PatientRecords.jsx` - View patient records
- `DoctorProfile.jsx` - Update profile

#### Admin Components
- `AdminDashboard.jsx` - Admin overview
- `UserManagement.jsx` - Manage users
- `AppointmentManagement.jsx` - Manage appointments
- `Reports.jsx` - Generate reports
- `SpecializationManagement.jsx` - Manage specializations

### 4. Setup React Router
Install and configure React Router:
```bash
npm install react-router-dom
```

Update `resources/js/app.js`:
```javascript
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './components/Auth/Login';
import PatientDashboard from './components/Patient/PatientDashboard';
// ... import other components

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/patient/dashboard" element={<PatientDashboard />} />
                // ... add more routes
            </Routes>
        </BrowserRouter>
    );
}
```

### 5. Setup Axios Interceptor  
Create `resources/js/api/axios.js`:
```javascript
import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;
```

## 🎨 UI Recommendations

### CSS Framework Options
- **Option 1**: Tailwind CSS (recommended)
  ```bash
  npm install -D tailwindcss postcss autoprefixer
  npx tailwindcss init
  ```

- **Option 2**: Bootstrap
  ```bash
  npm install bootstrap
  ```

- **Option 3**: Material-UI
  ```bash
  npm install @mui/material @emotion/react @emotion/styled
  ```

## 📊 Key Features to Implement

### Patient Features
1. ✅ Register/Login
2. ⏳ View available doctors and their schedules
3. ⏳ Book appointments with date/time selection
4. ⏳ Reschedule appointments
5. ⏳ Cancel appointments
6. ⏳ View appointment history
7. ⏳ View medical records/prescriptions

### Doctor Features
1. ✅ Register/Login
2. ⏳ Set weekly schedules
3. ⏳ View upcoming appointments
4. ⏳ Update appointment status
5. ⏳ Add prescriptions and diagnosis
6. ⏳ View patient history
7. ⏳ Manage availability

### Admin Features
1. ⏳ Dashboard with statistics
2. ⏳ Manage all users (CRUD)
3. ⏳ Approve/monitor appointments
4. ⏳ Generate reports (appointments, doctors, patients)
5. ⏳ Manage specializations
6. ⏳ System settings

## 🔒 Security Considerations

1. ✅ API authentication with Laravel Sanctum
2. ✅ Role-based access control
3. ⏳ CORS configuration
4. ⏳ Rate limiting
5. ⏳ Input validation
6. ⏳ CSRF protection
7. ⏳ Password hashing (already implemented)

## 📝 Testing Commands

```bash
# Test API endpoints
php artisan route:list --path=api

# Run migrations fresh with seed
php artisan migrate:fresh --seed

# Check database
php artisan tinker
>>> User::count()
>>> Doctor::count()

# Compile assets
npm run dev

# Start server
php artisan serve
```

## 🌐 Access URLs

- Frontend: http://localhost:8000
- API Base: http://localhost:8000/api
- API Docs: Consider adding Laravel Swagger

## 📦 Additional Packages to Consider

```bash
# For file uploads (profile images, documents)
composer require intervention/image

# For PDF generation (prescriptions, reports)
composer require barryvdh/laravel-dompdf

# For email notifications
# (Already included in Laravel)

# For real-time notifications (optional)
composer require pusher/pusher-php-server
npm install --save laravel-echo pusher-js
```

## 🐛 Common Issues & Solutions

### CORS Issues
Add to `config/cors.php`:
```php
'paths' => ['api/*', 'sanctum/csrf-cookie'],
'allowed_origins' => ['http://localhost:8000'],
'supports_credentials' => true,
```

### Sanctum Cookie Issues
Add to `.env`:
```
SESSION_DRIVER=cookie
SESSION_DOMAIN=localhost
SANCTUM_STATEFUL_DOMAINS=localhost:8000
```

## 📚 Resources

- [Laravel Documentation](https://laravel.com/docs)
- [React Documentation](https://react.dev)
- [Laravel Sanctum](https://laravel.com/docs/sanctum)
- [Laravel Mix](https://laravel-mix.com)

---

## Current Project Status

✅ **Backend Core**: Complete
- Database schema
- Models and relationships
- API routes structure
- Authentication system

⏳ **Backend Logic**: To implement
- Controller business logic
- Validation rules
- Error handling

⏳ **Frontend**: To implement
- React components
- State management
- API integration
- UI/UX design

---

**Next Immediate Steps:**
1. Create seeder data
2. Test API endpoints with Postman
3. Build React authentication components
4. Create patient booking flow
5. Implement doctor schedule management
