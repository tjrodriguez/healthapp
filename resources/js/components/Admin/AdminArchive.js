import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import Breadcrumbs from '../Common/Breadcrumbs';
import { Badge, LoadingSpinner, Button } from '../Common';

function AdminArchive() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadArchivedAppointments = async () => {
        try {
            setLoading(true);
            const response = await api.get('/admin/appointments', { params: { archived: 1, per_page: 200 } });
            setAppointments(response.data.data?.data || []);
        } catch (error) {
            console.error('Failed to load archived appointments:', error);
            setAppointments([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadArchivedAppointments();
    }, []);

    const handleUnarchiveAppointment = async (appointmentId) => {
        if (!confirm('Restore this archived appointment?')) return;

        try {
            await api.put(`/admin/appointments/${appointmentId}/unarchive`);
            loadArchivedAppointments();
        } catch (error) {
            console.error('Failed to restore appointment:', error);
            alert(error.response?.data?.message || 'Failed to restore appointment');
        }
    };

    const formatDate = (dateValue) => {
        if (!dateValue) return '-';
        const date = new Date(dateValue);
        if (Number.isNaN(date.getTime())) return '-';
        return date.toISOString().slice(0, 10);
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

    const getStatusClass = (status) => {
        const normalized = (status || '').toLowerCase();
        if (['pending', 'completed', 'cancelled', 'confirmed', 'rescheduled'].includes(normalized)) {
            return `admin-dashboard__status-badge--${normalized}`;
        }
        return 'admin-dashboard__status-badge--pending';
    };

    const brandInitial = (user?.name || 'A').trim().charAt(0).toUpperCase();

    return (
        <div className="admin-dashboard">
            <aside className="admin-dashboard__sidebar">
                <div className="admin-dashboard__brand">
                    <span className="admin-dashboard__brand-avatar" aria-hidden="true">{brandInitial}</span>
                    <span className="admin-dashboard__brand-name">{user?.name || 'Admin'}</span>
                </div>
                <nav className="admin-dashboard__nav">
                    <button type="button" className="admin-dashboard__nav-item" onClick={() => navigate('/admin/dashboard')}>
                        <span className="admin-dashboard__nav-icon" />
                        Dashboard
                    </button>
                    <button type="button" className="admin-dashboard__nav-item admin-dashboard__nav-item--active">
                        <span className="admin-dashboard__nav-icon" />
                        Archive
                    </button>
                </nav>
                <button onClick={logout} className="admin-dashboard__logout-btn">
                    Logout
                </button>
            </aside>

            <main className="admin-dashboard__main">
                <header className="admin-dashboard__topbar">
                    <div>
                        <Breadcrumbs
                            items={[
                                { label: 'Home', to: '/admin/dashboard' },
                                { label: 'Archive' },
                            ]}
                        />
                        <h1>Appointment Archive</h1>
                        <p>Admin-managed archive list with restore control.</p>
                    </div>
                    <span className="care-theme-tag">Governance</span>
                </header>

                <div className="admin-dashboard__content-card">
                    <div className="admin-dashboard__content-header">
                        <h3>Archived Appointments</h3>
                        <Button type="button" variant="primary" onClick={loadArchivedAppointments} disabled={loading}>
                            {loading ? 'Loading...' : 'Refresh'}
                        </Button>
                    </div>

                    <div className="admin-dashboard__table-container">
                        {loading ? (
                            <div style={{ padding: '40px', textAlign: 'center' }}>
                                <LoadingSpinner size="lg" message="Loading archived appointments..." />
                            </div>
                        ) : appointments.length === 0 ? (
                            <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
                                No archived appointments found.
                            </div>
                        ) : (
                            <table className="admin-dashboard__table">
                                <thead>
                                    <tr>
                                        <th>Patient</th>
                                        <th>Doctor</th>
                                        <th>Date</th>
                                        <th>Time</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {appointments.map((appointment) => (
                                        <tr key={appointment.id}>
                                            <td>{appointment.patient?.user?.name || '-'}</td>
                                            <td>Dr. {appointment.doctor?.user?.name || '-'}</td>
                                            <td>{formatDate(appointment.appointment_date)}</td>
                                            <td>{formatTime12Hour(appointment.appointment_time)}</td>
                                            <td>
                                                <Badge variant={appointment.status === 'completed' ? 'success' : appointment.status === 'cancelled' ? 'danger' : appointment.status === 'confirmed' ? 'info' : 'warning'}>
                                                    {appointment.status || 'pending'}
                                                </Badge>
                                            </td>
                                            <td>
                                                <Button
                                                    type="button"
                                                    variant="secondary"
                                                    size="sm"
                                                    onClick={() => handleUnarchiveAppointment(appointment.id)}
                                                >
                                                    Restore
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

export default AdminArchive;
