<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Models\Appointment;
use App\Models\DoctorSchedule;
use Carbon\Carbon;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Validator;

class DoctorController extends Controller
{
    private const SCHEDULING_TIMEZONE = 'Asia/Manila';
    private const STANDARD_CONSULTATION_INTERVALS = [15, 30, 60];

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
        Appointment::autoArchiveInactiveRecords();

        $doctor = $request->user()->doctor;

        if (!$doctor) {
            return response()->json([
                'success' => false,
                'message' => 'Doctor profile not found'
            ], 404);
        }

        $today = now()->toDateString();
        
        $stats = [
            'total_appointments' => $doctor->appointments()->activeForDashboards()->count(),
            'today_appointments' => $doctor->appointments()
                ->activeForDashboards()
                ->whereDate('appointment_date', $today)
                ->count(),
            'pending_appointments' => $doctor->appointments()
                ->activeForDashboards()
                ->where('status', 'pending')
                ->count(),
            'confirmed_appointments' => $doctor->appointments()
                ->activeForDashboards()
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
        Appointment::autoArchiveInactiveRecords();

        $doctor = $request->user()->doctor;

        if (!$doctor) {
            return response()->json([
                'success' => false,
                'message' => 'Doctor profile not found'
            ], 404);
        }

        $query = $doctor->appointments()->with(['patient.user']);
        $hasArchiveColumns = $this->hasArchiveColumns();

        if ($request->boolean('archived')) {
            if (!$hasArchiveColumns) {
                return response()->json([
                    'success' => true,
                    'data' => []
                ]);
            }

            $query->where(function ($archiveQuery) {
                $archiveQuery
                    ->whereNotNull('archived_by_doctor_at')
                    ->orWhereNotNull('archived_by_admin_at');
            });
        } elseif ($hasArchiveColumns) {
            $query->whereNull('archived_by_doctor_at')
                ->whereNull('archived_by_admin_at');
        }

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by date
        if ($request->has('date')) {
            $query->whereDate('appointment_date', $request->date);
        }

        try {
            $appointments = $query->orderBy('appointment_date', 'desc')
                ->orderBy('appointment_time', 'desc')
                ->get();
        } catch (QueryException $exception) {
            $errorMessage = $exception->getMessage();
            $archiveColumnError = str_contains($errorMessage, 'archived_by_doctor_at')
                || str_contains($errorMessage, 'archived_by_admin_at');

            if (!$archiveColumnError) {
                throw $exception;
            }

            if ($request->boolean('archived')) {
                return response()->json([
                    'success' => true,
                    'data' => []
                ]);
            }

            $fallbackQuery = $doctor->appointments()->with(['patient.user']);

            if ($request->has('status')) {
                $fallbackQuery->where('status', $request->status);
            }

            if ($request->has('date')) {
                $fallbackQuery->whereDate('appointment_date', $request->date);
            }

            $appointments = $fallbackQuery->orderBy('appointment_date', 'desc')
                ->orderBy('appointment_time', 'desc')
                ->get();
        }

        return response()->json([
            'success' => true,
            'data' => $appointments
        ]);
    }

    /**
     * Archive appointment for doctor view (soft archive).
     */
    public function archiveAppointment(Request $request, string $appointmentId)
    {
        $doctor = $request->user()->doctor;

        if (!$doctor) {
            return response()->json([
                'success' => false,
                'message' => 'Doctor profile not found'
            ], 404);
        }

        if (!$this->hasArchiveColumns()) {
            return response()->json([
                'success' => false,
                'message' => 'Archive columns are not available yet. Please run database migrations.'
            ], 400);
        }

        $appointment = Appointment::where('doctor_id', $doctor->id)
            ->whereNull('archived_by_doctor_at')
            ->find($appointmentId);

        if (!$appointment) {
            return response()->json([
                'success' => false,
                'message' => 'Appointment not found or already archived'
            ], 404);
        }

        $updates = [
            'archived_by_doctor_at' => now(),
        ];

        if (Appointment::hasArchiveAuditColumns()) {
            $updates['archived_at'] = now();
            $updates['archived_by'] = 'doctor:' . $request->user()->id;
        }

        $appointment->update($updates);

        return response()->json([
            'success' => true,
            'message' => 'Appointment archived in doctor archive',
            'data' => $appointment->load(['patient.user'])
        ]);
    }

    /**
     * Update appointment status (confirm, complete, cancel).
     */
    public function updateAppointmentStatus(Request $request, string $appointmentId)
    {
        $doctor = $request->user()->doctor;

        if (!$doctor) {
            return response()->json([
                'success' => false,
                'message' => 'Doctor profile not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:confirmed,completed,cancelled,rescheduled',
            'appointment_date' => 'required_if:status,rescheduled|date|after_or_equal:today',
            'appointment_time' => 'required_if:status,rescheduled|date_format:H:i',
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

        if ($request->status === 'rescheduled') {
            $rescheduleDate = Carbon::parse($request->appointment_date, self::SCHEDULING_TIMEZONE)->toDateString();
            $rescheduleTime = Carbon::parse($request->appointment_time, self::SCHEDULING_TIMEZONE)->format('H:i');

            $slotValidation = $this->validateSlotAvailability($doctor, $rescheduleDate, $rescheduleTime);

            if (!$slotValidation['valid']) {
                return response()->json([
                    'success' => false,
                    'message' => $slotValidation['message']
                ], 400);
            }

            $slotIsTaken = $this->hasConflictingAppointment($doctor, $rescheduleDate, $rescheduleTime, (int) $appointment->id);

            if ($slotIsTaken) {
                return response()->json([
                    'success' => false,
                    'message' => 'Selected slot conflicts with an existing appointment'
                ], 409);
            }

            $appointment->update([
                'status' => 'rescheduled',
                'appointment_date' => $rescheduleDate,
                'appointment_time' => $rescheduleTime,
                'notes' => $request->notes ?: 'Doctor rescheduled this appointment. Please check your updated schedule.',
                'prescription' => $request->prescription,
                'diagnosis' => $request->diagnosis,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Appointment rescheduled successfully',
                'data' => $appointment->load(['patient.user'])
            ]);
        }

        $appointment->update($request->only(['status', 'notes', 'prescription', 'diagnosis']));

        return response()->json([
            'success' => true,
            'message' => 'Appointment status updated successfully',
            'data' => $appointment->load(['patient.user'])
        ]);
    }

    private function validateSlotAvailability(Doctor $doctor, string $appointmentDate, string $appointmentTime): array
    {
        $date = Carbon::parse($appointmentDate, self::SCHEDULING_TIMEZONE);
        $dayOfWeek = $date->format('l');

        $schedule = DoctorSchedule::where('doctor_id', $doctor->id)
            ->where('day_of_week', $dayOfWeek)
            ->where('is_available', true)
            ->first();

        if (!$schedule) {
            return [
                'valid' => false,
                'message' => 'Selected date does not match the doctor\'s available weekday schedule'
            ];
        }

        $slotDuration = $this->getConsultationDurationMinutes($doctor);
        $requestedTime = Carbon::createFromFormat('H:i', Carbon::parse($appointmentTime, self::SCHEDULING_TIMEZONE)->format('H:i'), self::SCHEDULING_TIMEZONE);
        $windowStart = Carbon::createFromFormat('Y-m-d H:i:s', $date->toDateString() . ' ' . $schedule->start_time, self::SCHEDULING_TIMEZONE);
        $windowEnd = Carbon::createFromFormat('Y-m-d H:i:s', $date->toDateString() . ' ' . $schedule->end_time, self::SCHEDULING_TIMEZONE);
        $slotTime = Carbon::createFromFormat('Y-m-d H:i:s', $date->toDateString() . ' ' . $requestedTime->format('H:i:s'), self::SCHEDULING_TIMEZONE);

        if ($slotTime->lt($windowStart) || $slotTime->copy()->addMinutes($slotDuration)->gt($windowEnd)) {
            return [
                'valid' => false,
                'message' => 'Selected time is outside the doctor\'s configured schedule range'
            ];
        }

        $cursor = $windowStart->copy();

        while ($cursor->copy()->addMinutes($slotDuration)->lte($windowEnd)) {
            if ($cursor->format('H:i') === $slotTime->format('H:i')) {
                return [
                    'valid' => true,
                    'message' => ''
                ];
            }

            $cursor->addMinutes($slotDuration);
        }

        return [
            'valid' => false,
            'message' => 'Selected time does not match an available time slot for this doctor'
        ];
    }

    private function hasConflictingAppointment(Doctor $doctor, string $appointmentDate, string $appointmentTime, ?int $ignoreAppointmentId = null): bool
    {
        $slotDuration = $this->getConsultationDurationMinutes($doctor);

        $slotStart = Carbon::parse($appointmentDate . ' ' . Carbon::parse($appointmentTime, self::SCHEDULING_TIMEZONE)->format('H:i:s'), self::SCHEDULING_TIMEZONE);
        $slotEnd = $slotStart->copy()->addMinutes($slotDuration);

        $query = Appointment::where('doctor_id', $doctor->id)
            ->whereDate('appointment_date', $slotStart->toDateString())
            ->whereIn('status', ['pending', 'confirmed', 'rescheduled']);

        if ($ignoreAppointmentId) {
            $query->where('id', '!=', $ignoreAppointmentId);
        }

        $appointments = $query->get();

        foreach ($appointments as $existingAppointment) {
            $existingStart = Carbon::parse(
                $existingAppointment->appointment_date->format('Y-m-d') . ' ' . Carbon::parse($existingAppointment->appointment_time, self::SCHEDULING_TIMEZONE)->format('H:i:s'),
                self::SCHEDULING_TIMEZONE
            );

            $existingEnd = $existingStart->copy()->addMinutes($slotDuration);

            if ($slotStart->lt($existingEnd) && $slotEnd->gt($existingStart)) {
                return true;
            }
        }

        return false;
    }

    private function getConsultationDurationMinutes(Doctor $doctor): int
    {
        $duration = (int) ($doctor->consultation_duration ?? 30);

        return in_array($duration, self::STANDARD_CONSULTATION_INTERVALS, true) ? $duration : 30;
    }

    private function hasArchiveColumns(): bool
    {
        return Schema::hasColumn('appointments', 'archived_by_doctor_at')
            && Schema::hasColumn('appointments', 'archived_by_admin_at');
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
            'consultation_duration' => 'nullable|integer|in:15,30,60',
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

    /**
     * Get available slots for a doctor on a specific date.
     */
    public function availableSlots(Request $request, $id)
    {
        $request->validate([
            'date' => 'required|date_format:Y-m-d'
        ]);

        $date = \Carbon\Carbon::parse($request->date, self::SCHEDULING_TIMEZONE);

        $doctor = Doctor::find($id);

        if (!$doctor || !$doctor->is_available) {
            return response()->json(['success' => true, 'data' => []]);
        }
        
        $schedule = \App\Models\DoctorSchedule::where('doctor_id', $id)
            ->where('day_of_week', $date->format('l'))
            ->where('is_available', true)
            ->first();

        if (!$schedule) {
            return response()->json(['success' => true, 'data' => []]);
        }

        $appointments = \App\Models\Appointment::where('doctor_id', $id)
            ->whereDate('appointment_date', $date->toDateString())
            ->whereIn('status', ['pending', 'confirmed', 'rescheduled'])
            ->get();

        $slots = [];
        $start = \Carbon\Carbon::parse($date->toDateString() . ' ' . $schedule->start_time, self::SCHEDULING_TIMEZONE);
        $end = \Carbon\Carbon::parse($date->toDateString() . ' ' . $schedule->end_time, self::SCHEDULING_TIMEZONE);
        $slotDuration = $this->getConsultationDurationMinutes($doctor);

        while ($start->copy()->addMinutes($slotDuration)->lte($end)) {
            $slotStart = $start->copy();
            $slotEnd = $slotStart->copy()->addMinutes($slotDuration);

            $isBooked = $appointments->contains(function ($appointment) use ($slotStart, $slotEnd, $slotDuration) {
                $existingStart = \Carbon\Carbon::parse(
                    $appointment->appointment_date->format('Y-m-d') . ' ' . \Carbon\Carbon::parse($appointment->appointment_time, self::SCHEDULING_TIMEZONE)->format('H:i:s'),
                    self::SCHEDULING_TIMEZONE
                );

                $existingEnd = $existingStart->copy()->addMinutes($slotDuration);

                return $slotStart->lt($existingEnd) && $slotEnd->gt($existingStart);
            });

            if (!$isBooked) {
                $slots[] = $start->format('H:i');
            }
            $start->addMinutes($slotDuration);
        }

        return response()->json([
            'success' => true,
            'data' => $slots
        ]);
    }
}
