<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Specialization;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class SpecializationController extends Controller
{
    /**
     * Display a listing of all specializations.
     */
    public function index()
    {
        $specializations = Specialization::withCount('doctors')->get();
        
        return response()->json([
            'success' => true,
            'data' => $specializations
        ]);
    }

    /**
     * Store a newly created specialization (Admin only).
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255|unique:specializations',
            'description' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $specialization = Specialization::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Specialization created successfully',
            'data' => $specialization
        ], 201);
    }

    /**
     * Display the specified specialization with doctors.
     */
    public function show(string $id)
    {
        $specialization = Specialization::with(['doctors.user'])
            ->withCount('doctors')
            ->find($id);

        if (!$specialization) {
            return response()->json([
                'success' => false,
                'message' => 'Specialization not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $specialization
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $specialization = Specialization::find($id);

        if (!$specialization) {
            return response()->json([
                'success' => false,
                'message' => 'Specialization not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255|unique:specializations,name,' . $id,
            'description' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $specialization->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Specialization updated successfully',
            'data' => $specialization
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $specialization = Specialization::find($id);

        if (!$specialization) {
            return response()->json([
                'success' => false,
                'message' => 'Specialization not found'
            ], 404);
        }

        // Check if specialization has doctors
        if ($specialization->doctors()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete specialization with associated doctors'
            ], 400);
        }

        $specialization->delete();

        return response()->json([
            'success' => true,
            'message' => 'Specialization deleted successfully'
        ]);
    }
}
