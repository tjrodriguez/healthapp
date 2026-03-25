<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Doctor;
use App\Models\Patient;
use App\Models\Appointment;
use App\Models\Specialization;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class AdminController extends Controller
{
    /**
     * Get admin dashboard statistics and overview.
     */
    public function dashboard()
    {
        $stats = [
            'total_users' => User::count(),
            'total_patients' => Patient::count(),
            'total_doctors' => Doctor::count(),
            'total_appointments' => Appointment::count(),
            'pending_appointments' => Appointment::where('status', 'pending')->count(),
            'confirmed_appointments' => Appointment::where('status', 'confirmed')->count(),
            'completed_appointments' => Appointment::where('status', 'completed')->count(),
            'cancelled_appointments' => Appointment::where('status', 'cancelled')->count(),
            'today_appointments' => Appointment::whereDate('appointment_date', now()->toDateString())->count(),
            'total_specializations' => Specialization::count(),
        ];

        // Recent appointments
        $recentAppointments = Appointment::with(['patient.user', 'doctor.user', 'doctor.specialization'])
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        // Appointment trends (last 7 days)
        $appointmentTrends = Appointment::selectRaw('DATE(appointment_date) as date, COUNT(*) as count')
            ->where('appointment_date', '>=', now()->subDays(7))
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'stats' => $stats,
                'recent_appointments' => $recentAppointments,
                'appointment_trends' => $appointmentTrends
            ]
        ]);
    }

    /**
     * Get all users with pagination and filters.
     */
    public function getUsers(Request $request)
    {
        $query = User::query();

        // Filter by role
        if ($request->has('role')) {
            $query->where('role', $request->role);
        }

        // Search by name or email
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $users = $query->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 15);

        return response()->json([
            'success' => true,
            'data' => $users
        ]);
    }

    /**
     * Create a new user (doctor or patient).
     */
    public function createUser(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role' => 'required|in:doctor,patient,admin',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'date_of_birth' => 'nullable|date',
            'gender' => 'nullable|in:male,female,other',
            // Doctor specific fields
            'specialization_id' => 'nullable|required_if:role,doctor|exists:specializations,id',
            'license_number' => 'nullable|required_if:role,doctor|string|max:255',
            'years_of_experience' => 'nullable|integer|min:0',
            'qualifications' => 'nullable|string',
            'consultation_fee' => 'nullable|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        DB::beginTransaction();

        try {
            // Create user
            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'role' => $request->role,
                'phone' => $request->phone,
                'address' => $request->address,
                'date_of_birth' => $request->date_of_birth,
                'gender' => $request->gender,
            ]);

            // Create role-specific profile
            if ($request->role === 'doctor') {
                Doctor::create([
                    'user_id' => $user->id,
                    'specialization_id' => $request->specialization_id,
                    'license_number' => $request->license_number,
                    'years_of_experience' => $request->years_of_experience ?? 0,
                    'qualifications' => $request->qualifications,
                    'consultation_fee' => $request->consultation_fee ?? 0,
                    'is_available' => true,
                ]);
            } elseif ($request->role === 'patient') {
                Patient::create([
                    'user_id' => $user->id,
                    'emergency_contact' => $request->emergency_contact,
                    'blood_group' => $request->blood_group,
                    'allergies' => $request->allergies,
                ]);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'User created successfully',
                'data' => $user->load(['doctor', 'patient'])
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Failed to create user',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update user details.
     */
    public function updateUser(Request $request, $id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'User not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'nullable|string|max:255',
            'email' => 'nullable|string|email|max:255|unique:users,email,' . $id,
            'password' => 'nullable|string|min:8',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'date_of_birth' => 'nullable|date',
            'gender' => 'nullable|in:male,female,other',
            'is_active' => 'nullable|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->except('password');
        if ($request->filled('password')) {
            $data['password'] = Hash::make($request->password);
        }

        $user->update($data);

        return response()->json([
            'success' => true,
            'message' => 'User updated successfully',
            'data' => $user
        ]);
    }

    /**
     * Delete a user.
     */
    public function deleteUser($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'User not found'
            ], 404);
        }

        // Prevent deleting own account
        if ($user->id === auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete your own account'
            ], 400);
        }

        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'User deleted successfully'
        ]);
    }

    /**
     * Get all appointments with filters.
     */
    public function getAppointments(Request $request)
    {
        if (!$request->boolean('archived')) {
            Appointment::autoArchiveInactiveRecords();
        }

        $query = Appointment::with(['patient.user', 'doctor.user', 'doctor.specialization']);
        $hasArchiveColumns = $this->hasArchiveColumns();

        if ($request->boolean('archived')) {
            if ($hasArchiveColumns) {
                $query->where(function ($archiveQuery) {
                    $archiveQuery->whereNotNull('archived_by_admin_at')
                        ->orWhereNotNull('archived_by_doctor_at');
                });
            } else {
                $query->whereRaw('1 = 0');
            }
        } elseif ($hasArchiveColumns) {
            $query->whereNull('archived_by_admin_at')
                ->whereNull('archived_by_doctor_at');
        }

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by date range
        if ($request->has('from_date')) {
            $query->whereDate('appointment_date', '>=', $request->from_date);
        }

        if ($request->has('to_date')) {
            $query->whereDate('appointment_date', '<=', $request->to_date);
        }

        // Filter by doctor
        if ($request->has('doctor_id')) {
            $query->where('doctor_id', $request->doctor_id);
        }

        // Filter by patient
        if ($request->has('patient_id')) {
            $query->where('patient_id', $request->patient_id);
        }

        $appointments = $query->orderBy('appointment_date', 'desc')
            ->orderBy('appointment_time', 'desc')
            ->paginate($request->per_page ?? 15);

        return response()->json([
            'success' => true,
            'data' => $appointments
        ]);
    }

    /**
     * Archive an appointment (admin controlled archive).
     */
    public function archiveAppointment(string $id)
    {
        if (!$this->hasArchiveColumns()) {
            return response()->json([
                'success' => false,
                'message' => 'Archive columns are not available yet. Please run database migrations.'
            ], 400);
        }

        $appointment = Appointment::find($id);

        if (!$appointment) {
            return response()->json([
                'success' => false,
                'message' => 'Appointment not found'
            ], 404);
        }

        $updates = [
            'archived_by_admin_at' => now(),
        ];

        if (Appointment::hasArchiveAuditColumns()) {
            $updates['archived_at'] = now();
            $updates['archived_by'] = 'admin:' . auth()->id();
        }

        $appointment->update($updates);

        return response()->json([
            'success' => true,
            'message' => 'Appointment archived successfully',
            'data' => $appointment->load(['patient.user', 'doctor.user', 'doctor.specialization'])
        ]);
    }

    /**
     * Unarchive an appointment (admin only).
     */
    public function unarchiveAppointment(string $id)
    {
        if (!$this->hasArchiveColumns()) {
            return response()->json([
                'success' => false,
                'message' => 'Archive columns are not available yet. Please run database migrations.'
            ], 400);
        }

        $appointment = Appointment::find($id);

        if (!$appointment) {
            return response()->json([
                'success' => false,
                'message' => 'Appointment not found'
            ], 404);
        }

        $updates = [
            'archived_by_admin_at' => null,
            'archived_by_doctor_at' => null,
        ];

        if (Appointment::hasArchiveAuditColumns()) {
            $updates['archived_at'] = null;
            $updates['archived_by'] = null;
        }

        $appointment->update($updates);

        return response()->json([
            'success' => true,
            'message' => 'Appointment restored from archive',
            'data' => $appointment->load(['patient.user', 'doctor.user', 'doctor.specialization'])
        ]);
    }

    /**
     * Get detailed reports.
     */
    public function getReports(Request $request)
    {
        $reportType = $request->get('type', 'overview');

        switch ($reportType) {
            case 'appointments':
                return $this->getAppointmentReport($request);
            case 'doctors':
                return $this->getDoctorReport();
            case 'patients':
                return $this->getPatientReport();
            case 'revenue':
                return $this->getRevenueReport($request);
            default:
                return $this->getOverviewReport();
        }
    }

    private function getAppointmentReport(Request $request)
    {
        $fromDate = $request->get('from_date', now()->subMonth()->toDateString());
        $toDate = $request->get('to_date', now()->toDateString());

        $report = [
            'total' => Appointment::whereBetween('appointment_date', [$fromDate, $toDate])->count(),
            'by_status' => Appointment::selectRaw('status, COUNT(*) as count')
                ->whereBetween('appointment_date', [$fromDate, $toDate])
                ->groupBy('status')
                ->get(),
            'by_specialization' => Appointment::join('doctors', 'appointments.doctor_id', '=', 'doctors.id')
                ->join('specializations', 'doctors.specialization_id', '=', 'specializations.id')
                ->selectRaw('specializations.name, COUNT(*) as count')
                ->whereBetween('appointment_date', [$fromDate, $toDate])
                ->groupBy('specializations.name')
                ->get(),
            'daily_trend' => Appointment::selectRaw('DATE(appointment_date) as date, COUNT(*) as count')
                ->whereBetween('appointment_date', [$fromDate, $toDate])
                ->groupBy('date')
                ->orderBy('date')
                ->get(),
        ];

        return response()->json([
            'success' => true,
            'data' => $report
        ]);
    }

    private function hasArchiveColumns(): bool
    {
        return Schema::hasColumn('appointments', 'archived_by_admin_at')
            && Schema::hasColumn('appointments', 'archived_by_doctor_at');
    }

    private function getDoctorReport()
    {
        $doctors = Doctor::with(['user', 'specialization'])
            ->withCount(['appointments'])
            ->get()
            ->map(function($doctor) {
                return [
                    'id' => $doctor->id,
                    'name' => $doctor->user->name,
                    'specialization' => $doctor->specialization->name,
                    'total_appointments' => $doctor->appointments_count,
                    'completed_appointments' => $doctor->appointments()->where('status', 'completed')->count(),
                    'average_rating' => $doctor->appointments()->whereNotNull('rating')->avg('rating'),
                    'consultation_fee' => $doctor->consultation_fee,
                    'is_available' => $doctor->is_available,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $doctors
        ]);
    }

    private function getPatientReport()
    {
        $patients = Patient::with(['user'])
            ->withCount(['appointments'])
            ->get()
            ->map(function($patient) {
                return [
                    'id' => $patient->id,
                    'name' => $patient->user->name,
                    'email' => $patient->user->email,
                    'phone' => $patient->user->phone,
                    'total_appointments' => $patient->appointments_count,
                    'last_appointment' => $patient->appointments()->orderBy('appointment_date', 'desc')->first()?->appointment_date,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $patients
        ]);
    }

    private function getRevenueReport(Request $request)
    {
        $fromDate = $request->get('from_date', now()->subMonth()->toDateString());
        $toDate = $request->get('to_date', now()->toDateString());

        $revenue = Appointment::join('doctors', 'appointments.doctor_id', '=', 'doctors.id')
            ->where('appointments.status', 'completed')
            ->whereBetween('appointment_date', [$fromDate, $toDate])
            ->selectRaw('
                SUM(doctors.consultation_fee) as total_revenue,
                AVG(doctors.consultation_fee) as average_fee,
                COUNT(*) as completed_appointments
            ')
            ->first();

        $revenueBySpecialization = Appointment::join('doctors', 'appointments.doctor_id', '=', 'doctors.id')
            ->join('specializations', 'doctors.specialization_id', '=', 'specializations.id')
            ->where('appointments.status', 'completed')
            ->whereBetween('appointment_date', [$fromDate, $toDate])
            ->selectRaw('
                specializations.name,
                SUM(doctors.consultation_fee) as revenue,
                COUNT(*) as appointments
            ')
            ->groupBy('specializations.name')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'summary' => $revenue,
                'by_specialization' => $revenueBySpecialization
            ]
        ]);
    }

    private function getOverviewReport()
    {
        $overview = [
            'users' => [
                'total' => User::count(),
                'active' => User::where('is_active', true)->count(),
                'by_role' => User::selectRaw('role, COUNT(*) as count')
                    ->groupBy('role')
                    ->get()
            ],
            'appointments' => [
                'total' => Appointment::count(),
                'this_month' => Appointment::whereMonth('appointment_date', now()->month)->count(),
                'by_status' => Appointment::selectRaw('status, COUNT(*) as count')
                    ->groupBy('status')
                    ->get()
            ],
            'doctors' => [
                'total' => Doctor::count(),
                'available' => Doctor::where('is_available', true)->count()
            ],
            'specializations' => Specialization::withCount('doctors')->get()
        ];

        return response()->json([
            'success' => true,
            'data' => $overview
        ]);
    }
}
