import React, { useCallback, useEffect, useState } from 'react';
import api from '../../../api/axios';

const DEFAULT_SETTINGS = {
    notification_settings: {
        email_appointment_reminder: true,
        email_appointment_status_update: true,
    },
    display_settings: {
        theme: 'light',
        language: 'en',
        date_format: 'MM/DD/YYYY',
        time_format: '12h',
    },
    role_specific_settings: {
        email_notifications_enabled: true,
        system_alerts_enabled: true,
        api_activity_alerts: true,
        report_generation_frequency: 'weekly',
        system_log_retention_days: 90,
    },
};

function AdminSettingsTab() {
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [activeSection, setActiveSection] = useState('system');

    const loadSettings = useCallback(async () => {
        try {
            setLoading(true);
            const response = await api.get('/admin/settings');
            if (response.data.success) {
                const incoming = response.data.data || {};
                setSettings({
                    notification_settings: {
                        ...DEFAULT_SETTINGS.notification_settings,
                        ...(incoming.notification_settings || {}),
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
            const updatePayload = section === 'notifications' ? { notification_settings: settings.notification_settings } : section === 'display' ? { display_settings: settings.display_settings } : { role_specific_settings: settings.role_specific_settings };
            const response = await api.put('/admin/settings', updatePayload);
            if (response.data.success) {
                setSuccess('Settings saved successfully!');
                setTimeout(() => setSuccess(''), 3000);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    const handleToggle = (section, key) => {
        setSettings(prev => ({ ...prev, [section]: { ...prev[section], [key]: !prev[section][key] } }));
    };

    const handleInputChange = (section, key, value) => {
        setSettings(prev => ({ ...prev, [section]: { ...prev[section], [key]: value } }));
    };

    useEffect(() => {
        loadSettings();
    }, [loadSettings]);

    if (loading) return <div className="admin-settings-tab admin-dashboard__placeholder"><p>Loading settings...</p></div>;

    const NavButton = ({ section: sec, icon, label }) => (
        <button className={`settings-nav__item ${activeSection === sec ? 'settings-nav__item--active' : ''}`} onClick={() => setActiveSection(sec)}>
            <span className="settings-nav__icon">{icon}</span>{label}
        </button>
    );

    return (
        <div className="admin-settings-tab">
            <div className="settings-container">
                <div className="settings-sidebar">
                    <nav className="settings-nav">
                        <NavButton section="system" icon="⚙️" label="System" />
                        <NavButton section="notifications" icon="🔔" label="Notifications" />
                        <NavButton section="display" icon="🎨" label="Display" />
                    </nav>
                </div>
                <div className="settings-content">
                    {error && <div className="alert alert--error" role="alert">{error}</div>}
                    {success && <div className="alert alert--success" role="alert">{success}</div>}
                    {activeSection === 'system' && (
                        <section className="settings-section">
                            <h3 className="settings-section__title">System Settings</h3>
                            <p className="settings-section__description">Configure system-wide settings and preferences.</p>
                            <div className="settings-group">
                                <label className="settings-checkbox"><input type="checkbox" checked={settings.role_specific_settings.email_notifications_enabled} onChange={() => handleToggle('role_specific_settings', 'email_notifications_enabled')} /><span className="settings-checkbox__label">Enable email notifications</span></label>
                            </div>
                            <div className="settings-group">
                                <label className="settings-checkbox"><input type="checkbox" checked={settings.role_specific_settings.system_alerts_enabled} onChange={() => handleToggle('role_specific_settings', 'system_alerts_enabled')} /><span className="settings-checkbox__label">Enable system alerts</span></label>
                            </div>
                            <div className="settings-group">
                                <label className="settings-checkbox"><input type="checkbox" checked={settings.role_specific_settings.api_activity_alerts} onChange={() => handleToggle('role_specific_settings', 'api_activity_alerts')} /><span className="settings-checkbox__label">Enable API activity alerts</span></label>
                            </div>
                            <div className="settings-group">
                                <label htmlFor="report_freq" className="settings-label">Report Generation Frequency</label>
                                <select id="report_freq" className="settings-select" value={settings.role_specific_settings.report_generation_frequency} onChange={(e) => handleInputChange('role_specific_settings', 'report_generation_frequency', e.target.value)}>
                                    <option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option>
                                </select>
                            </div>
                            <div className="settings-group">
                                <label htmlFor="log_retention" className="settings-label">System Log Retention (Days)</label>
                                <input id="log_retention" type="number" className="settings-input" min="1" max="365" value={settings.role_specific_settings.system_log_retention_days} onChange={(e) => handleInputChange('role_specific_settings', 'system_log_retention_days', e.target.value)} />
                            </div>
                            <button className="button button--primary" onClick={() => handleSaveSettings('system')} disabled={saving}>{saving ? 'Saving...' : 'Save Settings'}</button>
                        </section>
                    )}
                    {activeSection === 'notifications' && (
                        <section className="settings-section">
                            <h3 className="settings-section__title">Notification Preferences</h3>
                            <div className="settings-group">
                                <label className="settings-checkbox"><input type="checkbox" checked={settings.notification_settings.email_appointment_reminder} onChange={() => handleToggle('notification_settings', 'email_appointment_reminder')} /><span className="settings-checkbox__label">Email appointment reminders</span></label>
                            </div>
                            <div className="settings-group">
                                <label className="settings-checkbox"><input type="checkbox" checked={settings.notification_settings.email_appointment_status_update} onChange={() => handleToggle('notification_settings', 'email_appointment_status_update')} /><span className="settings-checkbox__label">Email appointment status updates</span></label>
                            </div>
                            <button className="button button--primary" onClick={() => handleSaveSettings('notifications')} disabled={saving}>{saving ? 'Saving...' : 'Save Preferences'}</button>
                        </section>
                    )}
                    {activeSection === 'display' && (
                        <section className="settings-section">
                            <h3 className="settings-section__title">Display Preferences</h3>
                            <div className="settings-group">
                                <label htmlFor="theme" className="settings-label">Theme</label>
                                <select id="theme" className="settings-select" value={settings.display_settings.theme} onChange={(e) => handleInputChange('display_settings', 'theme', e.target.value)}>
                                    <option value="light">Light</option><option value="dark">Dark</option>
                                </select>
                            </div>
                            <div className="settings-group">
                                <label htmlFor="language" className="settings-label">Language</label>
                                <select id="language" className="settings-select" value={settings.display_settings.language} onChange={(e) => handleInputChange('display_settings', 'language', e.target.value)}>
                                    <option value="en">English</option><option value="es">Español</option><option value="fr">Français</option>
                                </select>
                            </div>
                            <button className="button button--primary" onClick={() => handleSaveSettings('display')} disabled={saving}>{saving ? 'Saving...' : 'Save Preferences'}</button>
                        </section>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AdminSettingsTab;
