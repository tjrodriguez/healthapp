import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../api/axios';

const DEFAULT_SETTINGS = {
    notification_settings: {
        email_appointment_reminder: true,
        email_appointment_status_update: true,
        sms_appointment_reminder: false,
        sms_appointment_status_update: false,
    },
    privacy_settings: {
        profile_visibility: 'public',
        share_contact_with_staff: true,
    },
    display_settings: {
        theme: 'light',
        language: 'en',
        date_format: 'MM/DD/YYYY',
        time_format: '12h',
    },
    role_specific_settings: {
        business_hours_enabled: true,
        business_hours_start: '09:00',
        business_hours_end: '17:00',
        auto_responder_enabled: false,
        auto_responder_message: 'Thank you for contacting. I will get back to you soon.',
        appointment_notification_preferences: 'all',
    },
};

function DoctorSettingsTab() {
    const { user } = useAuth();
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [activeSection, setActiveSection] = useState('notifications');

    const loadSettings = useCallback(async () => {
        try {
            setLoading(true);
            const response = await api.get('/doctor/settings');
            if (response.data.success) {
                const incoming = response.data.data || {};
                setSettings({
                    notification_settings: {
                        ...DEFAULT_SETTINGS.notification_settings,
                        ...(incoming.notification_settings || {}),
                    },
                    privacy_settings: {
                        ...DEFAULT_SETTINGS.privacy_settings,
                        ...(incoming.privacy_settings || {}),
                    },
                    display_settings: {
                        ...DEFAULT_SETTINGS.display_settings,
                        ...(incoming.display_settings || {}),
                    },
                    role_specific_settings: {
                        ...DEFAULT_SETTINGS.role_specific_settings,
                        ...(incoming.role_specific_settings || {}),
                    },
                });
            }
        } catch (err) {
            console.error('Failed to load settings:', err);
            setError('Unable to load your settings. Please try again.');
        } finally {
            setLoading(false);
        }
    }, []);

    const handleSaveSettings = async (section) => {
        try {
            setSaving(true);
            setError('');
            setSuccess('');

            const updatePayload = {};
            if (section === 'notifications') {
                updatePayload.notification_settings = settings.notification_settings;
            } else if (section === 'privacy') {
                updatePayload.privacy_settings = settings.privacy_settings;
            } else if (section === 'display') {
                updatePayload.display_settings = settings.display_settings;
            } else if (section === 'business') {
                updatePayload.role_specific_settings = settings.role_specific_settings;
            }

            const response = await api.put('/doctor/settings', updatePayload);
            if (response.data.success) {
                setSuccess('Settings saved successfully!');
                setTimeout(() => setSuccess(''), 3000);
            }
        } catch (err) {
            const apiMessage = err.response?.data?.message || 'Failed to save settings';
            setError(apiMessage);
        } finally {
            setSaving(false);
        }
    };

    const handleToggle = (section, key) => {
        setSettings(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [key]: !prev[section][key]
            }
        }));
    };

    const handleInputChange = (section, key, value) => {
        setSettings(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [key]: value
            }
        }));
    };

    useEffect(() => {
        loadSettings();
    }, [loadSettings]);

    if (loading) {
        return (
            <div className="doctor-settings-tab doctor-dashboard__placeholder">
                <p>Loading settings...</p>
            </div>
        );
    }

    return (
        <div className="doctor-settings-tab">
            <div className="settings-container">
                <div className="settings-sidebar">
                    <nav className="settings-nav">
                        <button
                            className={`settings-nav__item ${activeSection === 'notifications' ? 'settings-nav__item--active' : ''}`}
                            onClick={() => setActiveSection('notifications')}
                        >
                            <span className="settings-nav__icon">🔔</span>
                            Notifications
                        </button>
                        <button
                            className={`settings-nav__item ${activeSection === 'business' ? 'settings-nav__item--active' : ''}`}
                            onClick={() => setActiveSection('business')}
                        >
                            <span className="settings-nav__icon">⏰</span>
                            Business Hours
                        </button>
                        <button
                            className={`settings-nav__item ${activeSection === 'privacy' ? 'settings-nav__item--active' : ''}`}
                            onClick={() => setActiveSection('privacy')}
                        >
                            <span className="settings-nav__icon">🔒</span>
                            Privacy
                        </button>
                        <button
                            className={`settings-nav__item ${activeSection === 'display' ? 'settings-nav__item--active' : ''}`}
                            onClick={() => setActiveSection('display')}
                        >
                            <span className="settings-nav__icon">🎨</span>
                            Display
                        </button>
                    </nav>
                </div>

                <div className="settings-content">
                    {error && (
                        <div className="alert alert--error" role="alert">
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="alert alert--success" role="alert">
                            {success}
                        </div>
                    )}

                    {activeSection === 'notifications' && (
                        <section className="settings-section">
                            <h3 className="settings-section__title">Notification Preferences</h3>
                            <p className="settings-section__description">
                                Choose how you'd like to receive appointment notifications.
                            </p>

                            <div className="settings-group">
                                <label htmlFor="appointment_notification_preferences" className="settings-label">
                                    Appointment Notifications
                                </label>
                                <select
                                    id="appointment_notification_preferences"
                                    className="settings-select"
                                    value={settings.role_specific_settings.appointment_notification_preferences}
                                    onChange={(e) => handleInputChange('role_specific_settings', 'appointment_notification_preferences', e.target.value)}
                                >
                                    <option value="all">All appointments</option>
                                    <option value="pending_only">Pending appointments only</option>
                                    <option value="none">No notifications</option>
                                </select>
                            </div>

                            <div className="settings-group">
                                <label className="settings-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={settings.notification_settings.email_appointment_reminder}
                                        onChange={() => handleToggle('notification_settings', 'email_appointment_reminder')}
                                    />
                                    <span className="settings-checkbox__label">
                                        Email appointment reminders
                                    </span>
                                </label>
                            </div>

                            <div className="settings-group">
                                <label className="settings-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={settings.notification_settings.email_appointment_status_update}
                                        onChange={() => handleToggle('notification_settings', 'email_appointment_status_update')}
                                    />
                                    <span className="settings-checkbox__label">
                                        Email appointment status updates
                                    </span>
                                </label>
                            </div>

                            <div className="settings-group">
                                <label className="settings-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={settings.notification_settings.sms_appointment_reminder}
                                        onChange={() => handleToggle('notification_settings', 'sms_appointment_reminder')}
                                    />
                                    <span className="settings-checkbox__label">
                                        SMS appointment reminders
                                    </span>
                                </label>
                            </div>

                            <button
                                className="button button--primary"
                                onClick={() => handleSaveSettings('notifications')}
                                disabled={saving}
                            >
                                {saving ? 'Saving...' : 'Save Preferences'}
                            </button>
                        </section>
                    )}

                    {activeSection === 'business' && (
                        <section className="settings-section">
                            <h3 className="settings-section__title">Business Hours & Auto-Responder</h3>
                            <p className="settings-section__description">
                                Configure your work hours and set up automatic responses for appointments outside business hours.
                            </p>

                            <div className="settings-group">
                                <label className="settings-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={settings.role_specific_settings.business_hours_enabled}
                                        onChange={() => handleToggle('role_specific_settings', 'business_hours_enabled')}
                                    />
                                    <span className="settings-checkbox__label">
                                        Enable business hours
                                    </span>
                                </label>
                                <p className="settings-description">
                                    Limit appointment availability to your designated business hours.
                                </p>
                            </div>

                            {settings.role_specific_settings.business_hours_enabled && (
                                <>
                                    <div className="settings-group">
                                        <label htmlFor="business_hours_start" className="settings-label">
                                            Start Time
                                        </label>
                                        <input
                                            id="business_hours_start"
                                            type="time"
                                            className="settings-input"
                                            value={settings.role_specific_settings.business_hours_start}
                                            onChange={(e) => handleInputChange('role_specific_settings', 'business_hours_start', e.target.value)}
                                        />
                                    </div>

                                    <div className="settings-group">
                                        <label htmlFor="business_hours_end" className="settings-label">
                                            End Time
                                        </label>
                                        <input
                                            id="business_hours_end"
                                            type="time"
                                            className="settings-input"
                                            value={settings.role_specific_settings.business_hours_end}
                                            onChange={(e) => handleInputChange('role_specific_settings', 'business_hours_end', e.target.value)}
                                        />
                                    </div>
                                </>
                            )}

                            <div className="settings-group">
                                <label className="settings-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={settings.role_specific_settings.auto_responder_enabled}
                                        onChange={() => handleToggle('role_specific_settings', 'auto_responder_enabled')}
                                    />
                                    <span className="settings-checkbox__label">
                                        Enable auto-responder
                                    </span>
                                </label>
                                <p className="settings-description">
                                    Send an automatic message to patients scheduling outside business hours.
                                </p>
                            </div>

                            {settings.role_specific_settings.auto_responder_enabled && (
                                <div className="settings-group">
                                    <label htmlFor="auto_responder_message" className="settings-label">
                                        Auto-Responder Message
                                    </label>
                                    <textarea
                                        id="auto_responder_message"
                                        className="settings-textarea"
                                        value={settings.role_specific_settings.auto_responder_message}
                                        onChange={(e) => handleInputChange('role_specific_settings', 'auto_responder_message', e.target.value)}
                                        rows="4"
                                        maxLength="500"
                                    />
                                    <p className="settings-description">
                                        {settings.role_specific_settings.auto_responder_message.length}/500 characters
                                    </p>
                                </div>
                            )}

                            <button
                                className="button button--primary"
                                onClick={() => handleSaveSettings('business')}
                                disabled={saving}
                            >
                                {saving ? 'Saving...' : 'Save Preferences'}
                            </button>
                        </section>
                    )}

                    {activeSection === 'privacy' && (
                        <section className="settings-section">
                            <h3 className="settings-section__title">Privacy Settings</h3>
                            <p className="settings-section__description">
                                Control how your profile is displayed to patients.
                            </p>

                            <div className="settings-group">
                                <label htmlFor="profile_visibility" className="settings-label">
                                    Profile Visibility
                                </label>
                                <select
                                    id="profile_visibility"
                                    className="settings-select"
                                    value={settings.privacy_settings.profile_visibility}
                                    onChange={(e) => handleInputChange('privacy_settings', 'profile_visibility', e.target.value)}
                                >
                                    <option value="public">Public (Visible to all patients)</option>
                                    <option value="private">Private (Admin only)</option>
                                </select>
                            </div>

                            <button
                                className="button button--primary"
                                onClick={() => handleSaveSettings('privacy')}
                                disabled={saving}
                            >
                                {saving ? 'Saving...' : 'Save Preferences'}
                            </button>
                        </section>
                    )}

                    {activeSection === 'display' && (
                        <section className="settings-section">
                            <h3 className="settings-section__title">Display Preferences</h3>
                            <p className="settings-section__description">
                                Customize how content is displayed in the application.
                            </p>

                            <div className="settings-group">
                                <label htmlFor="theme" className="settings-label">
                                    Theme
                                </label>
                                <select
                                    id="theme"
                                    className="settings-select"
                                    value={settings.display_settings.theme}
                                    onChange={(e) => handleInputChange('display_settings', 'theme', e.target.value)}
                                >
                                    <option value="light">Light</option>
                                    <option value="dark">Dark</option>
                                </select>
                            </div>

                            <div className="settings-group">
                                <label htmlFor="language" className="settings-label">
                                    Language
                                </label>
                                <select
                                    id="language"
                                    className="settings-select"
                                    value={settings.display_settings.language}
                                    onChange={(e) => handleInputChange('display_settings', 'language', e.target.value)}
                                >
                                    <option value="en">English</option>
                                    <option value="es">Español</option>
                                    <option value="fr">Français</option>
                                </select>
                            </div>

                            <button
                                className="button button--primary"
                                onClick={() => handleSaveSettings('display')}
                                disabled={saving}
                            >
                                {saving ? 'Saving...' : 'Save Preferences'}
                            </button>
                        </section>
                    )}
                </div>
            </div>
        </div>
    );
}

export default DoctorSettingsTab;
