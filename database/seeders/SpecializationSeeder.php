<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Specialization;

class SpecializationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $specializations = [
            ['name' => 'General Medicine', 'description' => 'General health checkups and common illnesses'],
            ['name' => 'Cardiology', 'description' => 'Heart and cardiovascular system'],
            ['name' => 'Dermatology', 'description' => 'Skin, hair, and nail conditions'],
            ['name' => 'Pediatrics', 'description' => 'Medical care for infants,  children, and adolescents'],
            ['name' => 'Orthopedics', 'description' => 'Bones, joints, ligaments, and muscles'],
            ['name' => 'Neurology', 'description' => 'Brain and nervous system'],
            ['name' => 'Gynecology', 'description' => 'Female reproductive system'],
            ['name' => 'ENT', 'description' => 'Ear, nose, and throat'],
            ['name' => 'Ophthalmology', 'description' => 'Eye and vision care'],
            ['name' => 'Psychiatry', 'description' => 'Mental health and disorders'],
        ];

        foreach ($specializations as $specialization) {
            Specialization::create($specialization);
        }
    }
}
