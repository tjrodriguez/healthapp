<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UserPreferences extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'notification_settings',
        'privacy_settings',
        'display_settings',
        'role_specific_settings',
    ];

    protected $casts = [
        'notification_settings' => 'array',
        'privacy_settings' => 'array',
        'display_settings' => 'array',
        'role_specific_settings' => 'array',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get notification setting value with fallback to default.
     */
    public function getNotificationSetting(string $key, $default = true)
    {
        return $this->notification_settings[$key] ?? $default;
    }

    /**
     * Get privacy setting value with fallback to default.
     */
    public function getPrivacySetting(string $key, $default = 'private')
    {
        return $this->privacy_settings[$key] ?? $default;
    }

    /**
     * Get display setting value with fallback to default.
     */
    public function getDisplaySetting(string $key, $default = null)
    {
        return $this->display_settings[$key] ?? $default;
    }

    /**
     * Get role-specific setting value.
     */
    public function getRoleSpecificSetting(string $key, $default = null)
    {
        return $this->role_specific_settings[$key] ?? $default;
    }

    /**
     * Update notification settings.
     */
    public function updateNotificationSettings(array $settings): void
    {
        $this->notification_settings = array_merge($this->notification_settings ?? [], $settings);
        $this->save();
    }

    /**
     * Update privacy settings.
     */
    public function updatePrivacySettings(array $settings): void
    {
        $this->privacy_settings = array_merge($this->privacy_settings ?? [], $settings);
        $this->save();
    }

    /**
     * Update display settings.
     */
    public function updateDisplaySettings(array $settings): void
    {
        $this->display_settings = array_merge($this->display_settings ?? [], $settings);
        $this->save();
    }

    /**
     * Update role-specific settings.
     */
    public function updateRoleSpecificSettings(array $settings): void
    {
        $this->role_specific_settings = array_merge($this->role_specific_settings ?? [], $settings);
        $this->save();
    }
}
