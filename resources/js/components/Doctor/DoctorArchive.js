import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import Breadcrumbs from '../Common/Breadcrumbs';
import { Card, Badge, LoadingSpinner, Button } from '../Common';

function DoctorArchive() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [archiveStatusFilter, setArchiveStatusFilter] = useState('all');
    const [archiveSort, setArchiveSort] = useState('date_desc');
    const [archiveSearch, setArchiveSearch] = useState('');

    const loadArchivedAppointments = async (status = archiveStatusFilter) => {
        try {
            setLoading(true);
            const params = { archived: 1 };
            if (status && status !== 'all') {
                params.status = status;
            }

            const response = await api.get('/doctor/appointments', { params });
            setAppointments(response.data.data || []);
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

    const getSortedAppointments = (list) => {
        const sorted = [...list];

        if (archiveSort === 'date_asc') {
            sorted.sort((a, b) => new Date(a.appointment_date || 0) - new Date(b.appointment_date || 0));
        } else if (archiveSort === 'status_asc') {
            sorted.sort((a, b) => (a.status || '').localeCompare(b.status || ''));
        } else if (archiveSort === 'status_desc') {
            sorted.sort((a, b) => (b.status || '').localeCompare(a.status || ''));
        } else {
            sorted.sort((a, b) => new Date(b.appointment_date || 0) - new Date(a.appointment_date || 0));
        }

        return sorted;
    };

    const formatDate = (dateValue) => {
        if (!dateValue) return '-';
        if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dateValue)) {
            return dateValue.slice(0, 10);
        }
        const date = new Date(dateValue);
        if (Number.isNaN(date.getTime())) return '-';
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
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

    const brandInitial = (user?.name || 'D').trim().charAt(0).toUpperCase();
    const visibleAppointments = getSortedAppointments(
        appointments.filter((appointment) => {
            const search = archiveSearch.trim().toLowerCase();
            if (!search) return true;
            return (appointment.patient?.user?.name || '').toLowerCase().includes(search)
                || (appointment.reason || '').toLowerCase().includes(search);
        })
    );

    return (
        <div className="doctor-dashboard">
            <aside className="doctor-dashboard__sidebar">
                <div className="doctor-dashboard__brand">
                    <span className="doctor-dashboard__brand-avatar" aria-hidden="true">{brandInitial}</span>
                    <span className="doctor-dashboard__brand-name">Dr. {user?.name || 'Doctor'}</span>
                </div>

                <nav className="doctor-dashboard__nav">
                    <button type="button" className="doctor-dashboard__nav-item" onClick={() => navigate('/doctor/dashboard')}>
                        <span className="doctor-dashboard__nav-icon" />
                        Dashboard
                    </button>
                    <button type="button" className="doctor-dashboard__nav-item" onClick={() => navigate('/doctor/schedule')}>
                        <span className="doctor-dashboard__nav-icon" />
                        Weekly Schedule
                    </button>
                    <button type="button" className="doctor-dashboard__nav-item doctor-dashboard__nav-item--active">
                        <span className="doctor-dashboard__nav-icon" />
                        Archive
                    </button>
                </nav>

                <button onClick={logout} className="doctor-dashboard__logout-btn">
                    Logout
                </button>
            </aside>

            <main className="doctor-dashboard__main">
                <header className="doctor-dashboard__topbar">
                    <div>
                        <Breadcrumbs
                            items={[
                                { label: 'Home', to: '/doctor/dashboard' },
                                { label: 'Archive' },
                            ]}
                        />
                        <h1>Archived Appointments</h1>
                        <p>View archived appointments from doctor and admin actions.</p>
                    </div>
                    <span className="care-theme-tag">Records Management</span>
                </header>

                <section className="doctor-dashboard__content-card">
                    <div className="doctor-dashboard__content-header">
                        <h3>Archive List</h3>
                        <Button type="button" variant="primary" onClick={loadArchivedAppointments} disabled={loading}>
                            {loading ? 'Loading...' : 'Refresh'}
                        </Button>
                    </div>

                    <div className="doctor-dashboard__filters-row">
                        <input
                            type="text"
                            value={archiveSearch}
                            onChange={(e) => setArchiveSearch(e.target.value)}
                            className="doctor-dashboard__filter-input"
                            placeholder="Search patient or reason"
                        />
                        <select
                            value={archiveStatusFilter}
                            onChange={(e) => {
                                const value = e.target.value;
                                setArchiveStatusFilter(value);
                                loadArchivedAppointments(value);
                            }}
                            className="doctor-dashboard__filter-select"
                        >
                            <option value="all">All statuses</option>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="rescheduled">Rescheduled</option>
                        </select>
                        <select
                            value={archiveSort}
                            onChange={(e) => setArchiveSort(e.target.value)}
                            className="doctor-dashboard__filter-select"
                        >
                            <option value="date_desc">Date newest</option>
                            <option value="date_asc">Date oldest</option>
                            <option value="status_asc">Status A-Z</option>
                            <option value="status_desc">Status Z-A</option>
                        </select>
                    </div>

                    <div className="doctor-dashboard__table-container">
                        {loading ? (
                            <div style={{ padding: '40px', textAlign: 'center' }}>
                                <LoadingSpinner size="lg" message="Loading archived appointments..." />
                            </div>
                        ) : visibleAppointments.length === 0 ? (
                            <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
                                No archived appointments match your filters.
                            </div>
                        ) : (
                            <table className="doctor-dashboard__table">
                                <thead>
                                    <tr>
                                        <th>Patient</th>
                                        <th>Date</th>
                                        <th>Time</th>
                                        <th>Status</th>
                                        <th>Reason</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {visibleAppointments.map((appointment) => (
                                        <tr key={appointment.id}>
                                            <td>{appointment.patient?.user?.name || '-'}</td>
                                            <td>{formatDate(appointment.appointment_date)}</td>
                                            <td>{formatTime12Hour(appointment.appointment_time)}</td>
                                            <td>
                                                <Badge variant={appointment.status === 'completed' ? 'success' : appointment.status === 'cancelled' ? 'danger' : appointment.status === 'confirmed' ? 'info' : 'warning'}>
                                                    {appointment.status}
                                                </Badge>
                                            </td>
                                            <td>{appointment.reason || '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </section>
            </main>
        </div>
    );
}

export default DoctorArchive;
