<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Doctor;
use App\Models\Patient;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255|unique:users,name',
            'password' => 'required|string|min:8|confirmed',
            'role' => 'required|in:patient,doctor',
            'phone' => 'nullable|string',
            'address' => 'nullable|string',
            'date_of_birth' => 'nullable|date',
            'gender' => 'nullable|in:male,female,other',
            
            // Doctor specific fields
            'specialization_id' => 'nullable|required_if:role,doctor|exists:specializations,id',
            'license_number' => 'nullable|required_if:role,doctor|string|unique:doctors',
            'years_of_experience' => 'nullable|integer',
            'qualifications' => 'nullable|string',
            'consultation_fee' => 'nullable|numeric',
            'bio' => 'nullable|string',
            
            // Patient specific fields
            'blood_group' => 'nullable|string',
            'emergency_contact_name' => 'nullable|string',
            'emergency_contact_phone' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $generatedEmail = strtolower(preg_replace('/[^a-zA-Z0-9]/', '', $request->name)) . '_' . uniqid() . '@healthapp.internal';

        $user = User::create([
            'name' => $request->name,
            'email' => $generatedEmail,
            'password' => Hash::make($request->password),
            'role' => $request->role,
            'phone' => $request->phone,
            'address' => $request->address,
            'date_of_birth' => $request->date_of_birth,
            'gender' => $request->gender,
        ]);

        if ($request->role === 'doctor') {
            Doctor::create([
                'user_id' => $user->id,
                'specialization_id' => $request->specialization_id,
                'license_number' => $request->license_number,
                'years_of_experience' => $request->years_of_experience ?? 0,
                'qualifications' => $request->qualifications,
                'consultation_fee' => $request->consultation_fee ?? 0,
                'bio' => $request->bio,
            ]);
        } elseif ($request->role === 'patient') {
            Patient::create([
                'user_id' => $user->id,
                'blood_group' => $request->blood_group,
                'emergency_contact_name' => $request->emergency_contact_name,
                'emergency_contact_phone' => $request->emergency_contact_phone,
            ]);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Registration successful',
            'user' => $user->load($request->role),
            'token' => $token,
        ], 201);
    }

    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'login' => 'required|string',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $loginValue = $request->login;
        $user = User::where('email', $loginValue)
                    ->orWhere('name', $loginValue)
                    ->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        // Load related data based on role
        if ($user->isDoctor()) {
            $user->load('doctor.specialization');
        } elseif ($user->isPatient()) {
            $user->load('patient');
        }

        return response()->json([
            'message' => 'Login successful',
            'user' => $user,
            'token' => $token,
        ], 200);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logout successful'], 200);
    }

    public function user(Request $request)
    {
        $user = $request->user();

        if ($user->isDoctor()) {
            $user->load('doctor.specialization');
        } elseif ($user->isPatient()) {
            $user->load('patient');
        }

        return response()->json(['user' => $user], 200);
    }
}
