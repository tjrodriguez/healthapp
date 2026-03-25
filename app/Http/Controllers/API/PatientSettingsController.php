<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\UserPreferences;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PatientSettingsController extends Controller
{
    /**
     * Get patient settings.
     */
    public function getSettings(Request $request)
    {
        $user = $request->user();
        $preferences = $user->preferences ?? UserPreferences::create(['user_id' => $user->id]);

        return response()->json([
            'success' => true,
            'data' => [
                'notification_settings' => $preferences->notification_settings ?? [],
                'privacy_settings' => $preferences->privacy_settings ?? [],
                'display_settings' => $preferences->display_settings ?? [],
                'role_specific_settings' => $preferences->role_specific_settings ?? [],
            ]
        ]);
    }

    /**
     * Update patient settings.
     */
    public function updateSettings(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'notification_settings' => 'nullable|array',
            'notification_settings.email_appointment_reminder' => 'nullable|boolean',
            'notification_settings.email_appointment_status_update' => 'nullable|boolean',
            'notification_settings.sms_appointment_reminder' => 'nullable|boolean',
            'notification_settings.sms_appointment_status_update' => 'nullable|boolean',
            'privacy_settings' => 'nullable|array',
            'privacy_settings.profile_visibility' => 'nullable|in:public,private',
            'privacy_settings.share_contact_with_staff' => 'nullable|boolean',
            'display_settings' => 'nullable|array',
            'display_settings.theme' => 'nullable|in:light,dark',
            'display_settings.language' => 'nullable|in:en,es,fr',
            'display_settings.date_format' => 'nullable|in:MM/DD/YYYY,DD/MM/YYYY,YYYY-MM-DD',
            'display_settings.time_format' => 'nullable|in:12h,24h',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $preferences = $user->preferences ?? UserPreferences::create(['user_id' => $user->id]);

        if ($request->has('notification_settings')) {
            $preferences->updateNotificationSettings($request->notification_settings);
        }

        if ($request->has('privacy_settings')) {
            $preferences->updatePrivacySettings($request->privacy_settings);
        }

        if ($request->has('display_settings')) {
            $preferences->updateDisplaySettings($request->display_settings);
        }

        return response()->json([
            'success' => true,
            'message' => 'Settings updated successfully',
            'data' => [
                'notification_settings' => $preferences->notification_settings,
                'privacy_settings' => $preferences->privacy_settings,
                'display_settings' => $preferences->display_settings,
            ]
        ]);
    }
}
