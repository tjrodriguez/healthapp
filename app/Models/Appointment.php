<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;

class Appointment extends Model
{
    protected $fillable = [
        'patient_id',
        'doctor_id',
        'appointment_date',
        'appointment_time',
        'status',
        'reason',
        'notes',
        'prescription',
        'diagnosis',
        'archived_at',
        'archived_by',
        'archived_by_admin_at',
        'archived_by_doctor_at',
    ];

    protected $casts = [
        'appointment_date' => 'datetime',
        'archived_at' => 'datetime',
        'archived_by_admin_at' => 'datetime',
        'archived_by_doctor_at' => 'datetime',
    ];

    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeConfirmed($query)
    {
        return $query->where('status', 'confirmed');
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }

    public function scopeActiveForDashboards($query)
    {
        if (!self::hasArchiveColumns()) {
            return $query;
        }

        return $query->whereNull('archived_by_admin_at')
            ->whereNull('archived_by_doctor_at');
    }

    public static function hasArchiveColumns(): bool
    {
        return Schema::hasColumn('appointments', 'archived_by_admin_at')
            && Schema::hasColumn('appointments', 'archived_by_doctor_at');
    }

    public static function hasArchiveAuditColumns(): bool
    {
        return Schema::hasColumn('appointments', 'archived_at')
            && Schema::hasColumn('appointments', 'archived_by');
    }

    public static function autoArchiveInactiveRecords(): int
    {
        if (!self::hasArchiveColumns()) {
            return 0;
        }

        $updates = [
            'archived_by_admin_at' => now(),
        ];

        if (self::hasArchiveAuditColumns()) {
            $updates['archived_at'] = now();
            $updates['archived_by'] = 'system:auto-archive';
        }

        return static::query()
            ->whereNull('archived_by_admin_at')
            ->where(function ($query) {
                $query->whereIn('status', ['completed', 'cancelled'])
                    ->orWhere(function ($inactiveQuery) {
                        $inactiveQuery->whereDate('appointment_date', '<', now()->toDateString())
                            ->whereNotIn('status', ['pending', 'confirmed', 'rescheduled']);
                    });
            })
            ->update($updates);
    }
}
