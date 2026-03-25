<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\UserPreferences;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class AdminSettingsController extends Controller
{
    /**
     * Get admin settings.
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
                'role_specific_settings' => $preferences->role_specific_settings ?? [
                    'email_notifications_enabled' => true,
                    'system_alerts_enabled' => true,
                    'api_activity_alerts' => true,
                    'report_generation_frequency' => 'weekly',
                    'system_log_retention_days' => 90,
                ]
            ]
        ]);
    }

    /**
     * Update admin settings.
     */
    public function updateSettings(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'notification_settings' => 'nullable|array',
            'notification_settings.email_appointment_reminder' => 'nullable|boolean',
            'notification_settings.email_appointment_status_update' => 'nullable|boolean',
            'display_settings' => 'nullable|array',
            'display_settings.theme' => 'nullable|in:light,dark',
            'display_settings.language' => 'nullable|in:en,es,fr',
            'display_settings.date_format' => 'nullable|in:MM/DD/YYYY,DD/MM/YYYY,YYYY-MM-DD',
            'display_settings.time_format' => 'nullable|in:12h,24h',
            'role_specific_settings' => 'nullable|array',
            'role_specific_settings.email_notifications_enabled' => 'nullable|boolean',
            'role_specific_settings.system_alerts_enabled' => 'nullable|boolean',
            'role_specific_settings.api_activity_alerts' => 'nullable|boolean',
            'role_specific_settings.report_generation_frequency' => 'nullable|in:daily,weekly,monthly',
            'role_specific_settings.system_log_retention_days' => 'nullable|integer|min:1|max:365',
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

        if ($request->has('role_specific_settings')) {
            $preferences->updateRoleSpecificSettings($request->role_specific_settings);
        }

        return response()->json([
            'success' => true,
            'message' => 'Settings updated successfully',
            'data' => [
                'notification_settings' => $preferences->notification_settings,
                'privacy_settings' => $preferences->privacy_settings,
                'display_settings' => $preferences->display_settings,
                'role_specific_settings' => $preferences->role_specific_settings,
            ]
        ]);
    }
}
