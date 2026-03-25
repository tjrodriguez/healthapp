<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\DoctorController;
use App\Http\Controllers\API\PatientController;
use App\Http\Controllers\API\AppointmentController;
use App\Http\Controllers\API\DoctorScheduleController;
use App\Http\Controllers\API\AdminController;
use App\Http\Controllers\API\SpecializationController;
use App\Http\Controllers\API\PatientSettingsController;
use App\Http\Controllers\API\DoctorSettingsController;
use App\Http\Controllers\API\AdminSettingsController;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Get all specializations (public)
Route::get('/specializations', [SpecializationController::class, 'index']);

// Get all available doctors (public)
Route::get('/doctors', [DoctorController::class, 'index']);
Route::get('/doctors/{id}', [DoctorController::class, 'show']);
Route::get('/doctors/{id}/availability', [DoctorController::class, 'availableSlots']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    
    // Patient routes (for patients only)
    Route::middleware('check.role:patient')->prefix('patient')->group(function () {
        Route::get('/appointments', [AppointmentController::class, 'index']);
        Route::post('/appointments/book', [AppointmentController::class, 'store']);
        Route::get('/appointments/{id}', [AppointmentController::class, 'show']);
        Route::put('/appointments/{id}', [AppointmentController::class, 'update']);
        Route::delete('/appointments/{id}', [AppointmentController::class, 'destroy']);
        Route::get('/dashboard', [PatientController::class, 'dashboard']);
        Route::put('/profile', [PatientController::class, 'updateProfile']);
        Route::get('/settings', [PatientSettingsController::class, 'getSettings']);
        Route::put('/settings', [PatientSettingsController::class, 'updateSettings']);
    });
    
    // Doctor routes (for doctors only)
    Route::middleware('check.role:doctor')->prefix('doctor')->group(function () {
        Route::get('/appointments', [DoctorController::class, 'appointments']);
        Route::put('/appointments/{id}/status', [DoctorController::class, 'updateAppointmentStatus']);
        Route::put('/appointments/{id}/archive', [DoctorController::class, 'archiveAppointment']);
        Route::put('/appointments/{id}/archieve', [DoctorController::class, 'archiveAppointment']);
        Route::get('/dashboard', [DoctorController::class, 'dashboard']);
        Route::put('/profile', [DoctorController::class, 'updateProfile']);
        Route::get('/settings', [DoctorSettingsController::class, 'getSettings']);
        Route::put('/settings', [DoctorSettingsController::class, 'updateSettings']);
    });
    
    // Doctor Schedule routes (for doctors only)
    Route::middleware('check.role:doctor')->group(function () {
        Route::get('/doctor-schedules', [DoctorScheduleController::class, 'index']);
        Route::post('/doctor-schedules', [DoctorScheduleController::class, 'store']);
        Route::get('/doctor-schedules/{id}', [DoctorScheduleController::class, 'show']);
        Route::put('/doctor-schedules/{id}', [DoctorScheduleController::class, 'update']);
        Route::delete('/doctor-schedules/{id}', [DoctorScheduleController::class, 'destroy']);
    });
    
    // Admin routes (for admins only)
    Route::middleware('check.role:admin')->prefix('admin')->group(function () {
        Route::get('/dashboard', [AdminController::class, 'dashboard']);
        Route::get('/users', [AdminController::class, 'getUsers']);
        Route::post('/users', [AdminController::class, 'createUser']);
        Route::put('/users/{id}', [AdminController::class, 'updateUser']);
        Route::delete('/users/{id}', [AdminController::class, 'deleteUser']);
        Route::get('/appointments', [AdminController::class, 'getAppointments']);
        Route::put('/appointments/{id}/archive', [AdminController::class, 'archiveAppointment']);
        Route::put('/appointments/{id}/archieve', [AdminController::class, 'archiveAppointment']);
        Route::put('/appointments/{id}/unarchive', [AdminController::class, 'unarchiveAppointment']);
        Route::put('/appointments/{id}/approve', [AdminController::class, 'approveAppointment']);
        Route::get('/reports', [AdminController::class, 'getReports']);
        Route::post('/specializations', [SpecializationController::class, 'store']);
        Route::put('/specializations/{id}', [SpecializationController::class, 'update']);
        Route::delete('/specializations/{id}', [SpecializationController::class, 'destroy']);
        Route::get('/settings', [AdminSettingsController::class, 'getSettings']);
        Route::put('/settings', [AdminSettingsController::class, 'updateSettings']);
    });
});
