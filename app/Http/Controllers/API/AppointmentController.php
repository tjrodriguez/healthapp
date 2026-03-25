<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\DoctorSchedule;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class AppointmentController extends Controller
{
    private const SCHEDULING_TIMEZONE = 'Asia/Manila';
    private const STANDARD_CONSULTATION_INTERVALS = [15, 30, 60];

    /**
     * Get patient's appointments.
     */
    public function index(Request $request)
    {
        Appointment::autoArchiveInactiveRecords();

        $patient = $request->user()->patient;

        if (!$patient) {
            return response()->json([
                'success' => false,
                'message' => 'Patient profile not found'
            ], 404);
        }

        $query = $patient->appointments()
            ->with(['doctor.user', 'doctor.specialization'])
            ->activeForDashboards();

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
     * Book a new appointment.
     */
    public function store(Request $request)
    {
        $patient = $request->user()->patient;

        if (!$patient) {
            return response()->json([
                'success' => false,
                'message' => 'Patient profile not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'doctor_id' => 'required|exists:doctors,id',
            'appointment_date' => 'required|date|after_or_equal:today',
            'appointment_time' => 'required|date_format:H:i',
            'reason' => 'required|string|max:500'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $doctor = Doctor::find($request->doctor_id);
        if (!$doctor->is_available) {
            return response()->json([
                'success' => false,
                'message' => 'Doctor is not currently available'
            ], 400);
        }

        $slotValidation = $this->validateSlotAvailability($doctor, $request->appointment_date, $request->appointment_time);

        if (!$slotValidation['valid']) {
            return response()->json([
                'success' => false,
                'message' => $slotValidation['message']
            ], 400);
        }

        $appointment = DB::transaction(function () use ($patient, $request, $doctor) {
            $conflict = $this->hasConflictingAppointment(
                $doctor,
                $request->appointment_date,
                $request->appointment_time
            );

            if ($conflict) {
                return null;
            }

            return Appointment::create([
                'patient_id' => $patient->id,
                'doctor_id' => $request->doctor_id,
                'appointment_date' => $request->appointment_date,
                'appointment_time' => $request->appointment_time,
                'reason' => $request->reason,
                'status' => 'pending'
            ]);
        });

        if (!$appointment) {
            return response()->json([
                'success' => false,
                'message' => 'Selected slot is already occupied by another appointment'
            ], 409);
        }

        return response()->json([
            'success' => true,
            'message' => 'Appointment booked successfully',
            'data' => $appointment->load(['doctor.user', 'doctor.specialization'])
        ], 201);
    }

    /**
     * Display the specified appointment.
     */
    public function show(Request $request, string $id)
    {
        $patient = $request->user()->patient;

        $appointment = Appointment::with(['doctor.user', 'doctor.specialization'])
            ->where('patient_id', $patient->id)
            ->activeForDashboards()
            ->find($id);

        if (!$appointment) {
            return response()->json([
                'success' => false,
                'message' => 'Appointment not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $appointment
        ]);
    }

    /**
     * Update/Reschedule the specified appointment.
     */
    public function update(Request $request, string $id)
    {
        $patient = $request->user()->patient;

        $appointment = Appointment::where('patient_id', $patient->id)
            ->activeForDashboards()
            ->find($id);

        if (!$appointment) {
            return response()->json([
                'success' => false,
                'message' => 'Appointment not found'
            ], 404);
        }

        // Can't update past or completed appointments
        if ($appointment->status === 'completed' || $appointment->appointment_date < now()->toDateString()) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot update past or completed appointments'
            ], 400);
        }

        $validator = Validator::make($request->all(), [
            'appointment_date' => 'nullable|date|after_or_equal:today',
            'appointment_time' => 'nullable|date_format:H:i',
            'reason' => 'nullable|string|max:500'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        // If rescheduling, check for conflicts
        if ($request->has('appointment_date') || $request->has('appointment_time')) {
            $date = $request->appointment_date ?? $appointment->appointment_date;
            $time = $request->appointment_time ?? $appointment->appointment_time;

            $doctor = Doctor::find($appointment->doctor_id);

            if (!$doctor || !$doctor->is_available) {
                return response()->json([
                    'success' => false,
                    'message' => 'Doctor is not currently available'
                ], 400);
            }

            $slotValidation = $this->validateSlotAvailability($doctor, $date, $time);

            if (!$slotValidation['valid']) {
                return response()->json([
                    'success' => false,
                    'message' => $slotValidation['message']
                ], 400);
            }

            $existingAppointment = $this->hasConflictingAppointment($doctor, $date, $time, (int) $appointment->id);

            if ($existingAppointment) {
                return response()->json([
                    'success' => false,
                    'message' => 'Selected slot conflicts with an existing appointment'
                ], 409);
            }

            $appointment->status = 'rescheduled';
        }

        $appointment->update($request->only(['appointment_date', 'appointment_time', 'reason']));

        return response()->json([
            'success' => true,
            'message' => 'Appointment updated successfully',
            'data' => $appointment->load(['doctor.user', 'doctor.specialization'])
        ]);
    }

    /**
     * Cancel the specified appointment.
     */
    public function destroy(Request $request, string $id)
    {
        $patient = $request->user()->patient;

        $appointment = Appointment::where('patient_id', $patient->id)
            ->activeForDashboards()
            ->find($id);

        if (!$appointment) {
            return response()->json([
                'success' => false,
                'message' => 'Appointment not found'
            ], 404);
        }

        // Can't cancel past or completed appointments
        if ($appointment->status === 'completed' || $appointment->appointment_date < now()->toDateString()) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot cancel past or completed appointments'
            ], 400);
        }

        $appointment->update(['status' => 'cancelled']);

        return response()->json([
            'success' => true,
            'message' => 'Appointment cancelled successfully'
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
        $matchesTemplate = false;

        while ($cursor->copy()->addMinutes($slotDuration)->lte($windowEnd)) {
            if ($cursor->format('H:i') === $slotTime->format('H:i')) {
                $matchesTemplate = true;
                break;
            }

            $cursor->addMinutes($slotDuration);
        }

        if (!$matchesTemplate) {
            return [
                'valid' => false,
                'message' => 'Selected time does not match an available time slot for this doctor'
            ];
        }

        return [
            'valid' => true,
            'message' => ''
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

        $appointments = $query->lockForUpdate()->get();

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
}
