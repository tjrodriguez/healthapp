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
        profile_visibility: 'private',
        share_contact_with_staff: true,
    },
    display_settings: {
        theme: 'light',
        language: 'en',
        date_format: 'MM/DD/YYYY',
        time_format: '12h',
    },
};

function PatientSettingsTab() {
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
            const response = await api.get('/patient/settings');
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
            }

            const response = await api.put('/patient/settings', updatePayload);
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

    const handleSelectChange = (section, key, value) => {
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
            <div className="patient-settings-tab patient-dashboard__placeholder">
                <p>Loading settings...</p>
            </div>
        );
    }

    return (
        <div className="patient-settings-tab">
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
                                Choose how you'd like to receive appointment updates.
                            </p>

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
                                <p className="settings-description">
                                    Receive email notifications before your appointments.
                                </p>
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
                                <p className="settings-description">
                                    Get notified when your appointment status changes.
                                </p>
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
                                <p className="settings-description">
                                    Receive text message reminders for upcoming appointments.
                                </p>
                            </div>

                            <div className="settings-group">
                                <label className="settings-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={settings.notification_settings.sms_appointment_status_update}
                                        onChange={() => handleToggle('notification_settings', 'sms_appointment_status_update')}
                                    />
                                    <span className="settings-checkbox__label">
                                        SMS appointment status updates
                                    </span>
                                </label>
                                <p className="settings-description">
                                    Get SMS notifications when your appointment status changes.
                                </p>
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

                    {activeSection === 'privacy' && (
                        <section className="settings-section">
                            <h3 className="settings-section__title">Privacy Settings</h3>
                            <p className="settings-section__description">
                                Control how your information is shared and displayed.
                            </p>

                            <div className="settings-group">
                                <label htmlFor="profile_visibility" className="settings-label">
                                    Profile Visibility
                                </label>
                                <select
                                    id="profile_visibility"
                                    className="settings-select"
                                    value={settings.privacy_settings.profile_visibility}
                                    onChange={(e) => handleSelectChange('privacy_settings', 'profile_visibility', e.target.value)}
                                >
                                    <option value="private">Private (Only visible to doctors)</option>
                                    <option value="public">Public (Visible to all)</option>
                                </select>
                                <p className="settings-description">
                                    Control who can see your profile in the system.
                                </p>
                            </div>

                            <div className="settings-group">
                                <label className="settings-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={settings.privacy_settings.share_contact_with_staff}
                                        onChange={() => handleToggle('privacy_settings', 'share_contact_with_staff')}
                                    />
                                    <span className="settings-checkbox__label">
                                        Share contact information with staff
                                    </span>
                                </label>
                                <p className="settings-description">
                                    Allow medical staff to use your contact information for appointments and follow-ups.
                                </p>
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
                                    onChange={(e) => handleSelectChange('display_settings', 'theme', e.target.value)}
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
                                    onChange={(e) => handleSelectChange('display_settings', 'language', e.target.value)}
                                >
                                    <option value="en">English</option>
                                    <option value="es">Español</option>
                                    <option value="fr">Français</option>
                                </select>
                            </div>

                            <div className="settings-group">
                                <label htmlFor="date_format" className="settings-label">
                                    Date Format
                                </label>
                                <select
                                    id="date_format"
                                    className="settings-select"
                                    value={settings.display_settings.date_format}
                                    onChange={(e) => handleSelectChange('display_settings', 'date_format', e.target.value)}
                                >
                                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                                </select>
                            </div>

                            <div className="settings-group">
                                <label htmlFor="time_format" className="settings-label">
                                    Time Format
                                </label>
                                <select
                                    id="time_format"
                                    className="settings-select"
                                    value={settings.display_settings.time_format}
                                    onChange={(e) => handleSelectChange('display_settings', 'time_format', e.target.value)}
                                >
                                    <option value="12h">12-Hour (AM/PM)</option>
                                    <option value="24h">24-Hour</option>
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

export default PatientSettingsTab;
