import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Breadcrumbs from '../Common/Breadcrumbs';
import DoctorOverviewTab from './tabs/DoctorOverviewTab';
import DoctorPatientRecordsTab from './tabs/DoctorPatientRecordsTab';
import DoctorReportsTab from './tabs/DoctorReportsTab';
import DoctorArchiveTab from './tabs/DoctorArchiveTab';
import DoctorSettingsTab from './tabs/DoctorSettingsTab';

const DOCTOR_SYNC_EVENT = 'doctor-appointments-updated';

function DoctorDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const isFetchingRef = useRef(false);

    const getLocalDateKey = (date) => {
        if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const loadAppointments = useCallback(async (withLoading = true) => {
        if (isFetchingRef.current) {
            return;
        }

        try {
            isFetchingRef.current = true;

            if (withLoading) {
                setLoading(true);
            }

            const response = await api.get('/doctor/appointments');
            setAppointments(response.data.data || []);
        } catch (error) {
            console.error('Failed to load appointments:', error);
        } finally {
            if (withLoading) {
                setLoading(false);
            }
            isFetchingRef.current = false;
        }
    }, []);

    useEffect(() => {
        loadAppointments();

        const refreshAppointments = () => {
            loadAppointments(false);
        };

        const handleVisibilityChange = () => {
            if (!document.hidden) {
                refreshAppointments();
            }
        };

        const intervalId = setInterval(() => {
            if (!document.hidden) {
                loadAppointments(false);
            }
        }, 30000);

        window.addEventListener('focus', refreshAppointments);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener(DOCTOR_SYNC_EVENT, refreshAppointments);

        return () => {
            clearInterval(intervalId);
            window.removeEventListener('focus', refreshAppointments);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener(DOCTOR_SYNC_EVENT, refreshAppointments);
        };
    }, [loadAppointments]);

    const notifyDoctorSync = () => {
        window.dispatchEvent(new Event(DOCTOR_SYNC_EVENT));
    };

    const handleUpdateStatus = async (appointmentId, status) => {
        try {
            await api.put(`/doctor/appointments/${appointmentId}/status`, { status });
            await loadAppointments(false);
            notifyDoctorSync();
        } catch (error) {
            console.error('Failed to update status:', error);
        }
    };

    const handleRescheduleAppointment = async (appointment) => {
        const defaultDate = formatDate(appointment.appointment_date);
        const defaultTime = (appointment.appointment_time || '09:00:00').slice(0, 5);

        const newDate = window.prompt('Enter new date (YYYY-MM-DD)', defaultDate);
        if (!newDate) return;

        if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate)) {
            window.alert('Invalid date format. Use YYYY-MM-DD.');
            return;
        }

        const newTime = window.prompt('Enter new time (HH:MM)', defaultTime);
        if (!newTime) return;

        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(newTime)) {
            window.alert('Invalid time format. Use HH:MM (24-hour).');
            return;
        }

        try {
            await api.put(`/doctor/appointments/${appointment.id}/status`, {
                status: 'rescheduled',
                appointment_date: newDate,
                appointment_time: newTime,
                notes: 'Doctor rescheduled this appointment. Please check your updated schedule.',
            });
            await loadAppointments(false);
            notifyDoctorSync();
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Failed to reschedule appointment';
            window.alert(errorMessage);
        }
    };

    const handleArchiveAppointment = async (appointmentId) => {
        if (!window.confirm('Archive this appointment? You can view it in the Archive page.')) return;

        try {
            await api.put(`/doctor/appointments/${appointmentId}/archive`);
            await loadAppointments(false);
            notifyDoctorSync();
        } catch (error) {
            const status = error?.response?.status;
            if (status === 404) {
                try {
                    await api.put(`/doctor/appointments/${appointmentId}/archieve`);
                    await loadAppointments(false);
                    notifyDoctorSync();
                    return;
                } catch (fallbackError) {
                    const fallbackMessage = fallbackError.response?.data?.message || 'Failed to archive appointment';
                    window.alert(fallbackMessage);
                    return;
                }
            }

            const errorMessage = error.response?.data?.message || 'Failed to archive appointment';
            window.alert(errorMessage);
        }
    };

    const formatDate = (dateValue) => {
        if (!dateValue) return '-';
        if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dateValue)) {
            return dateValue.slice(0, 10);
        }

        const date = new Date(dateValue);
        if (Number.isNaN(date.getTime())) return '-';
        return getLocalDateKey(date);
    };

    const formatTime12Hour = (timeValue) => {
        if (!timeValue) return '-';
        const [hoursRaw, minutesRaw] = String(timeValue).split(':');
        const hours = Number(hoursRaw);
        const minutes = Number(minutesRaw);

        if (Number.isNaN(hours) || Number.isNaN(minutes)) {
            return timeValue;
        }

        const meridiem = hours >= 12 ? 'PM' : 'AM';
        const hour12 = hours % 12 === 0 ? 12 : hours % 12;
        const minuteText = String(minutes).padStart(2, '0');
        return `${hour12}:${minuteText} ${meridiem}`;
    };

    const tabTitleMap = {
        dashboard: 'Doctor Dashboard',
        patients: 'Patient Records',
        reports: 'Reports & Analytics',
        archive: 'Archived Appointments',
        settings: 'Settings',
    };

    const tabSubtitleMap = {
        dashboard: `Welcome, Dr. ${user?.name || 'Doctor'}!`,
        patients: 'View your patient directory and medical history',
        reports: 'View appointment trends and performance analytics',
        archive: 'View archived appointments from doctor and admin actions.',
        settings: 'Manage account preferences and system options',
    };

    const tabThemeMap = {
        dashboard: 'Clinical Overview',
        patients: 'Records',
        reports: 'Analytics',
        archive: 'Records Management',
        settings: 'Preferences',
    };

    const brandInitial = (user?.name || 'D').trim().charAt(0).toUpperCase();

    return (
        <div className="doctor-dashboard">
            <aside className={`doctor-dashboard__sidebar ${isSidebarOpen ? 'doctor-dashboard__sidebar--open' : ''}`}>
                <div className="doctor-dashboard__brand">
                    <span className="doctor-dashboard__brand-avatar" aria-hidden="true">{brandInitial}</span>
                    <span className="doctor-dashboard__brand-name">Dr. {user?.name || 'Doctor'}</span>
                </div>

                <nav className="doctor-dashboard__nav" aria-label="Doctor dashboard sections">
                    <button
                        type="button"
                        className={`doctor-dashboard__nav-item ${activeTab === 'dashboard' ? 'doctor-dashboard__nav-item--active' : ''}`}
                        onClick={() => {
                            setActiveTab('dashboard');
                            setIsSidebarOpen(false);
                        }}
                        aria-current={activeTab === 'dashboard' ? 'page' : undefined}
                    >
                        <span className="doctor-dashboard__nav-icon" />
                        Dashboard
                    </button>
                    <button
                        type="button"
                        className={`doctor-dashboard__nav-item ${activeTab === 'patients' ? 'doctor-dashboard__nav-item--active' : ''}`}
                        onClick={() => {
                            setActiveTab('patients');
                            setIsSidebarOpen(false);
                        }}
                        aria-current={activeTab === 'patients' ? 'page' : undefined}
                    >
                        <span className="doctor-dashboard__nav-icon" />
                        Patient Records
                    </button>
                    <button
                        type="button"
                        className={`doctor-dashboard__nav-item ${activeTab === 'reports' ? 'doctor-dashboard__nav-item--active' : ''}`}
                        onClick={() => {
                            setActiveTab('reports');
                            setIsSidebarOpen(false);
                        }}
                        aria-current={activeTab === 'reports' ? 'page' : undefined}
                    >
                        <span className="doctor-dashboard__nav-icon" />
                        Reports
                    </button>
                    <button type="button" className="doctor-dashboard__nav-item" onClick={() => navigate('/doctor/schedule')}>
                        <span className="doctor-dashboard__nav-icon" />
                        Weekly Schedule
                    </button>
                    <button
                        type="button"
                        className={`doctor-dashboard__nav-item ${activeTab === 'archive' ? 'doctor-dashboard__nav-item--active' : ''}`}
                        onClick={() => {
                            setActiveTab('archive');
                            setIsSidebarOpen(false);
                        }}
                        aria-current={activeTab === 'archive' ? 'page' : undefined}
                    >
                        <span className="doctor-dashboard__nav-icon" />
                        Archive
                    </button>
                        <button
                            type="button"
                            className={`doctor-dashboard__nav-item ${activeTab === 'settings' ? 'doctor-dashboard__nav-item--active' : ''}`}
                            onClick={() => {
                                setActiveTab('settings');
                                setIsSidebarOpen(false);
                            }}
                            aria-current={activeTab === 'settings' ? 'page' : undefined}
                        >
                            <span className="doctor-dashboard__nav-icon" />
                            Settings
                        </button>
                </nav>

                <button type="button" onClick={logout} className="doctor-dashboard__logout-btn" aria-label="Logout from doctor account">
                    Logout
                </button>
            </aside>

            <main className="doctor-dashboard__main" role="main">
                <header className="doctor-dashboard__topbar">
                    <button
                        type="button"
                        className="doctor-dashboard__sidebar-toggle"
                        aria-label="Toggle doctor sidebar navigation"
                        aria-expanded={isSidebarOpen}
                        onClick={() => setIsSidebarOpen((prev) => !prev)}
                    >
                        ☰
                    </button>
                    <div>
                        <Breadcrumbs
                            items={[
                                { label: 'Home', to: '/doctor/dashboard' },
                                { label: tabTitleMap[activeTab] || 'Doctor Dashboard' },
                            ]}
                        />
                        <h1>{tabTitleMap[activeTab] || 'Doctor Dashboard'}</h1>
                        <p>{tabSubtitleMap[activeTab] || tabSubtitleMap.dashboard}</p>
                    </div>
                    <span className="care-theme-tag">{tabThemeMap[activeTab] || tabThemeMap.dashboard}</span>
                </header>

                {activeTab === 'dashboard' && (
                    <DoctorOverviewTab
                        appointments={appointments}
                        loading={loading}
                        loadAppointments={loadAppointments}
                        handleUpdateStatus={handleUpdateStatus}
                        handleRescheduleAppointment={handleRescheduleAppointment}
                        handleArchiveAppointment={handleArchiveAppointment}
                        formatDate={formatDate}
                        formatTime12Hour={formatTime12Hour}
                        getLocalDateKey={getLocalDateKey}
                        navigate={navigate}
                        onOpenArchive={() => setActiveTab('archive')}
                        user={user}
                    />
                )}

                {activeTab === 'patients' && (
                    <DoctorPatientRecordsTab
                        appointments={appointments}
                        formatDate={formatDate}
                        formatTime12Hour={formatTime12Hour}
                    />
                )}

                {activeTab === 'reports' && (
                    <DoctorReportsTab appointments={appointments} />
                )}

                {activeTab === 'archive' && (
                    <DoctorArchiveTab formatDate={formatDate} formatTime12Hour={formatTime12Hour} />
                )}

                {activeTab === 'settings' && (
                    <DoctorSettingsTab />
                )}
            </main>
        </div>
    );
}

export default DoctorDashboard;
