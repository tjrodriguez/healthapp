<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PatientController extends Controller
{
    /**
     * Get patient dashboard with statistics.
     */
    public function dashboard(Request $request)
    {
        Appointment::autoArchiveInactiveRecords();

        $patient = $request->user()->patient;

        if (!$patient) {
            return response()->json([
                'success' => false,
                'message' => 'Patient profile not found'
            ], 404);
        }

        $today = now()->toDateString();
        
        $stats = [
            'total_appointments' => $patient->appointments()->activeForDashboards()->count(),
            'upcoming_appointments' => $patient->appointments()
                ->activeForDashboards()
                ->whereIn('status', ['pending', 'confirmed'])
                ->where('appointment_date', '>=', $today)
                ->count(),
            'completed_appointments' => $patient->appointments()
                ->activeForDashboards()
                ->where('status', 'completed')
                ->count(),
            'cancelled_appointments' => $patient->appointments()
                ->activeForDashboards()
                ->where('status', 'cancelled')
                ->count(),
        ];

        // Get next appointment
        $nextAppointment = $patient->appointments()
            ->with(['doctor.user', 'doctor.specialization'])
            ->activeForDashboards()
            ->whereIn('status', ['pending', 'confirmed'])
            ->where('appointment_date', '>=', $today)
            ->orderBy('appointment_date')
            ->orderBy('appointment_time')
            ->first();

        return response()->json([
            'success' => true,
            'data' => [
                'patient' => $patient->load('user'),
                'stats' => $stats,
                'next_appointment' => $nextAppointment
            ]
        ]);
    }

    /**
     * Update patient profile.
     */
    public function updateProfile(Request $request)
    {
        $patient = $request->user()->patient;

        if (!$patient) {
            return response()->json([
                'success' => false,
                'message' => 'Patient profile not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'blood_group' => 'nullable|string|max:10',
            'medical_history' => 'nullable|string',
            'allergies' => 'nullable|string',
            'emergency_contact_name' => 'nullable|string|max:255',
            'emergency_contact_phone' => 'nullable|string|max:20',
            'name' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'date_of_birth' => 'nullable|date',
            'gender' => 'nullable|in:male,female,other'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        // Update user fields
        if ($request->has(['name', 'phone', 'address', 'date_of_birth', 'gender'])) {
            $request->user()->update($request->only(['name', 'phone', 'address', 'date_of_birth', 'gender']));
        }

        // Update patient fields
        $patient->update($request->only(['blood_group', 'medical_history', 'allergies', 'emergency_contact_name', 'emergency_contact_phone']));

        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully',
            'data' => $patient->load('user')
        ]);
    }
}
