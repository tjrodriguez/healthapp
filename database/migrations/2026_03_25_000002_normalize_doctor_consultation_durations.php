<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table('doctors')
            ->where(function ($query) {
                $query->whereNotIn('consultation_duration', [15, 30, 60])
                    ->orWhereNull('consultation_duration');
            })
            ->update([
                'consultation_duration' => 30,
            ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
    }
};
