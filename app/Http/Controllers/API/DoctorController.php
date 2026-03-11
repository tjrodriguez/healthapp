<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Models\Appointment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class DoctorController extends Controller
{
    /**
     * Display a listing of available doctors with filters.
     */
    public function index(Request $request)
    {
        $query = Doctor::with(['user', 'specialization', 'schedules'])
            ->where('is_available', true);

        // Filter by specialization
        if ($request->has('specialization_id')) {
            $query->where('specialization_id', $request->specialization_id);
        }

        // Search by name
        if ($request->has('search')) {
            $search = $request->search;
            $query->whereHas('user', function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%");
            });
        }

        $doctors = $query->get();

        return response()->json([
            'success' => true,
            'data' => $doctors
        ]);
    }

    /**
     * Display the specified doctor with schedules and availability.
     */
    public function show(string $id)
    {
        $doctor = Doctor::with(['user', 'specialization', 'schedules'])
            ->find($id);

        if (!$doctor) {
            return response()->json([
                'success' => false,
                'message' => 'Doctor not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $doctor
        ]);
    }

    /**
     * Get doctor's dashboard statistics.
     */
    public function dashboard(Request $request)
    {
        $doctor = $request->user()->doctor;

        if (!$doctor) {
            return response()->json([
                'success' => false,
                'message' => 'Doctor profile not found'
            ], 404);
        }

        $today = now()->toDateString();
        
        $stats = [
            'total_appointments' => $doctor->appointments()->count(),
            'today_appointments' => $doctor->appointments()
                ->whereDate('appointment_date', $today)
                ->count(),
            'pending_appointments' => $doctor->appointments()
                ->where('status', 'pending')
                ->count(),
            'confirmed_appointments' => $doctor->appointments()
                ->where('status', 'confirmed')
                ->whereDate('appointment_date', '>=', $today)
                ->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => [
                'doctor' => $doctor->load(['user', 'specialization']),
                'stats' => $stats
            ]
        ]);
    }

    /**
     * Get doctor's appointments.
     */
    public function appointments(Request $request)
    {
        $doctor = $request->user()->doctor;

        if (!$doctor) {
            return response()->json([
                'success' => false,
                'message' => 'Doctor profile not found'
            ], 404);
        }

        $query = $doctor->appointments()->with(['patient.user']);

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by date
        if ($request->has('date')) {
            $query->whereDate('appointment_date', $request->date);
        }

        $appointments = $query->orderBy('appointment_date', 'desc')
            ->orderBy('appointment_time', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $appointments
        ]);
    }

    /**
     * Update appointment status (confirm, complete, cancel).
     */
    public function updateAppointmentStatus(Request $request, string $appointmentId)
    {
        $doctor = $request->user()->doctor;

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:confirmed,completed,cancelled',
            'notes' => 'nullable|string',
            'prescription' => 'nullable|string',
            'diagnosis' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $appointment = Appointment::where('doctor_id', $doctor->id)
            ->find($appointmentId);

        if (!$appointment) {
            return response()->json([
                'success' => false,
                'message' => 'Appointment not found'
            ], 404);
        }

        $appointment->update($request->only(['status', 'notes', 'prescription', 'diagnosis']));

        return response()->json([
            'success' => true,
            'message' => 'Appointment status updated successfully',
            'data' => $appointment->load(['patient.user'])
        ]);
    }

    /**
     * Update doctor profile.
     */
    public function updateProfile(Request $request)
    {
        $doctor = $request->user()->doctor;

        if (!$doctor) {
            return response()->json([
                'success' => false,
                'message' => 'Doctor profile not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'specialization_id' => 'nullable|exists:specializations,id',
            'license_number' => 'nullable|string|max:255',
            'years_of_experience' => 'nullable|integer|min:0',
            'qualifications' => 'nullable|string',
            'consultation_fee' => 'nullable|numeric|min:0',
            'consultation_duration' => 'nullable|integer|min:15',
            'bio' => 'nullable|string',
            'is_available' => 'nullable|boolean',
            'name' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        // Update user fields
        if ($request->has('name') || $request->has('phone') || $request->has('address')) {
            $request->user()->update($request->only(['name', 'phone', 'address']));
        }

        // Update doctor fields
        $doctor->update($request->except(['name', 'phone', 'address']));

        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully',
            'data' => $doctor->load(['user', 'specialization'])
        ]);
    }
}
