import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

function AdminDashboard() {
    const { user, logout } = useAuth();
    const [stats, setStats] = useState({});
    const [recentAppointments, setRecentAppointments] = useState([]);
    const [users, setUsers] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [archivedAppointments, setArchivedAppointments] = useState([]);
    const [archivedAppointmentsCount, setArchivedAppointmentsCount] = useState(0);
    const [specializations, setSpecializations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [userRoleFilter, setUserRoleFilter] = useState('all');
    const [userSort, setUserSort] = useState('newest');
    const [userSearch, setUserSearch] = useState('');
    const [doctorSearch, setDoctorSearch] = useState('');
    const [appointmentStatusFilter, setAppointmentStatusFilter] = useState('all');
    const [appointmentSort, setAppointmentSort] = useState('date_desc');
    const [archiveStatusFilter, setArchiveStatusFilter] = useState('all');
    const [archiveSort, setArchiveSort] = useState('date_desc');
    const [calendarMonth, setCalendarMonth] = useState(() => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), 1);
    });
    const [calendarAppointments, setCalendarAppointments] = useState([]);
    const [calendarLoading, setCalendarLoading] = useState(false);
    const [selectedCalendarDate, setSelectedCalendarDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [upcomingAppointments, setUpcomingAppointments] = useState([]);
    const [recentUsersForLogs, setRecentUsersForLogs] = useState([]);
    const [showUserModal, setShowUserModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const isDashboardFetchingRef = useRef(false);
    const isCalendarFetchingRef = useRef(false);
    const [editUser, setEditUser] = useState({ id: null, name: '', email: '', password: '', phone: '' });
    const [newUser, setNewUser] = useState({
        name: '', email: '', password: '', role: 'patient', phone: '',
        // Doctor-specific fields
        specialization_id: '',
        license_number: '',
        years_of_experience: '',
        qualifications: '',
        consultation_fee: ''
    });

    const loadDashboard = useCallback(async () => {
        if (isDashboardFetchingRef.current) {
            return;
        }

        try {
            isDashboardFetchingRef.current = true;
            const response = await api.get('/admin/dashboard');
            setStats(response.data.data?.stats || {});
            setRecentAppointments(response.data.data?.recent_appointments || []);
        } catch (error) {
            console.error('Failed to load dashboard:', error);
        } finally {
            setLoading(false);
            isDashboardFetchingRef.current = false;
        }
    }, []);

    const loadCalendarAppointments = useCallback(async (monthDate = calendarMonth) => {
        if (isCalendarFetchingRef.current) {
            return;
        }

        try {
            isCalendarFetchingRef.current = true;
            setCalendarLoading(true);
            const year = monthDate.getFullYear();
            const month = monthDate.getMonth();
            const fromDate = new Date(year, month, 1).toISOString().slice(0, 10);
            const toDate = new Date(year, month + 1, 0).toISOString().slice(0, 10);

            const response = await api.get('/admin/appointments', {
                params: {
                    from_date: fromDate,
                    to_date: toDate,
                    per_page: 500,
                },
            });

            setCalendarAppointments(response.data.data?.data || []);
        } catch (error) {
            console.error('Failed to load calendar appointments:', error);
            setCalendarAppointments([]);
        } finally {
            setCalendarLoading(false);
            isCalendarFetchingRef.current = false;
        }
    }, [calendarMonth]);

    useEffect(() => {
        loadDashboard();
        loadArchivedAppointmentsCount();
        loadSpecializations();
        loadUpcomingAppointments();
        loadRecentUsersForLogs();
    }, [loadDashboard]);

    useEffect(() => {
        if (activeTab === 'dashboard') {
            loadCalendarAppointments(calendarMonth);
        }
    }, [calendarMonth, activeTab, loadCalendarAppointments]);

    useEffect(() => {
        const refreshDashboard = () => {
            if (activeTab !== 'dashboard') {
                return;
            }

            loadDashboard();
            loadCalendarAppointments(calendarMonth);
            loadUpcomingAppointments();
            loadRecentUsersForLogs();
            loadArchivedAppointmentsCount();
        };

        const handleVisibilityChange = () => {
            if (!document.hidden) {
                refreshDashboard();
            }
        };

        window.addEventListener('focus', refreshDashboard);
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            window.removeEventListener('focus', refreshDashboard);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [activeTab, calendarMonth, loadDashboard, loadCalendarAppointments]);

    const loadUsers = async () => {
        try {
            const response = await api.get('/admin/users', { params: { per_page: 100 } });
            setUsers(response.data.data?.data || []);
        } catch (error) {
            console.error('Failed to load users:', error);
        }
    };

    const loadDoctors = async () => {
        try {
            const response = await api.get('/admin/users', {
                params: { role: 'doctor', per_page: 100 }
            });
            setDoctors(response.data.data?.data || []);
        } catch (error) {
            console.error('Failed to load doctors:', error);
        }
    };

    const loadAppointments = async (status = appointmentStatusFilter) => {
        try {
            const params = { per_page: 100 };
            if (status && status !== 'all') {
                params.status = status;
            }
            const response = await api.get('/admin/appointments', { params });
            setAppointments(response.data.data?.data || []);
        } catch (error) {
            console.error('Failed to load appointments:', error);
        }
    };

    const loadUpcomingAppointments = async () => {
        try {
            const today = new Date();
            const fromDate = today.toISOString().slice(0, 10);
            const response = await api.get('/admin/appointments', {
                params: {
                    from_date: fromDate,
                    per_page: 300,
                },
            });

            const upcoming = (response.data.data?.data || [])
                .filter((appointment) => {
                    const status = (appointment.status || '').toLowerCase();
                    return ['pending', 'confirmed', 'rescheduled'].includes(status);
                })
                .sort((a, b) => {
                    const aDate = new Date(`${formatDate(a.appointment_date)}T${a.appointment_time || '00:00:00'}`);
                    const bDate = new Date(`${formatDate(b.appointment_date)}T${b.appointment_time || '00:00:00'}`);
                    return aDate - bDate;
                })
                .slice(0, 6);

            setUpcomingAppointments(upcoming);
        } catch (error) {
            console.error('Failed to load upcoming appointments:', error);
            setUpcomingAppointments([]);
        }
    };

    const loadRecentUsersForLogs = async () => {
        try {
            const response = await api.get('/admin/users', { params: { per_page: 12 } });
            setRecentUsersForLogs(response.data.data?.data || []);
        } catch (error) {
            console.error('Failed to load activity users:', error);
            setRecentUsersForLogs([]);
        }
    };

    const loadSpecializations = async () => {
        try {
            const response = await api.get('/specializations');
            setSpecializations(response.data.data || []);
        } catch (error) {
            console.error('Failed to load specializations:', error);
        }
    };

    const loadArchivedAppointmentsCount = async () => {
        try {
            const response = await api.get('/admin/appointments', {
                params: {
                    archived: 1,
                    per_page: 1,
                },
            });

            setArchivedAppointmentsCount(response.data.data?.total || 0);
        } catch (error) {
            console.error('Failed to load archived appointments count:', error);
            setArchivedAppointmentsCount(0);
        }
    };

    const loadArchivedAppointments = async (status = archiveStatusFilter) => {
        try {
            const params = { archived: 1, per_page: 200 };
            if (status && status !== 'all') {
                params.status = status;
            }

            const response = await api.get('/admin/appointments', { params });
            setArchivedAppointments(response.data.data?.data || []);
        } catch (error) {
            console.error('Failed to load archived appointments:', error);
            setArchivedAppointments([]);
        }
    };

    const formatCompact = (value) => {
        const number = Number(value || 0);
        if (number >= 1000) {
            return `${(number / 1000).toFixed(1)}K`;
        }
        return `${number}`;
    };

    const formatDate = (dateValue) => {
        if (!dateValue) return '-';
        const date = new Date(dateValue);
        if (Number.isNaN(date.getTime())) return '-';
        return date.toISOString().slice(0, 10);
    };

    const toDateKey = (dateValue) => {
        const date = new Date(dateValue);
        if (Number.isNaN(date.getTime())) return null;
        return date.toISOString().slice(0, 10);
    };

    const getStatusClass = (status) => {
        const normalized = (status || '').toLowerCase();
        if (['pending', 'completed', 'cancelled', 'confirmed', 'rescheduled'].includes(normalized)) {
            return `admin-dashboard__status-badge--${normalized}`;
        }
        return 'admin-dashboard__status-badge--pending';
    };

    const formatDateTime = (dateValue) => {
        if (!dateValue) return '-';
        const date = new Date(dateValue);
        if (Number.isNaN(date.getTime())) return '-';
        return date.toLocaleString();
    };

    const sortByDateDesc = (a, b, field) => new Date(b?.[field] || 0) - new Date(a?.[field] || 0);
    const sortByDateAsc = (a, b, field) => new Date(a?.[field] || 0) - new Date(b?.[field] || 0);

    const getSortedUsers = (list, sortMode) => {
        const sorted = [...list];
        if (sortMode === 'name_asc') {
            sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        } else if (sortMode === 'name_desc') {
            sorted.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
        } else if (sortMode === 'oldest') {
            sorted.sort((a, b) => sortByDateAsc(a, b, 'created_at'));
        } else {
            sorted.sort((a, b) => sortByDateDesc(a, b, 'created_at'));
        }
        return sorted;
    };

    const getSortedAppointments = (list, sortMode) => {
        const sorted = [...list];
        if (sortMode === 'status_asc') {
            sorted.sort((a, b) => (a.status || '').localeCompare(b.status || ''));
        } else if (sortMode === 'status_desc') {
            sorted.sort((a, b) => (b.status || '').localeCompare(a.status || ''));
        } else if (sortMode === 'date_asc') {
            sorted.sort((a, b) => sortByDateAsc(a, b, 'appointment_date'));
        } else {
            sorted.sort((a, b) => sortByDateDesc(a, b, 'appointment_date'));
        }
        return sorted;
    };

    const navItems = [
        { key: 'dashboard', label: 'Dashboard' },
        { key: 'users', label: 'Users' },
        { key: 'doctors', label: 'Doctors' },
        { key: 'appointments', label: 'Appointments' },
        { key: 'archive', label: 'Archive' },
        { key: 'activity-logs', label: 'Activity Logs' },
        { key: 'settings', label: 'Settings' },
    ];

    const tabTitleMap = {
        dashboard: 'Dashboard',
        users: 'Users',
        doctors: 'Doctors',
        appointments: 'Appointments',
        archive: 'Archive',
        'activity-logs': 'Activity Logs',
        settings: 'Settings',
        reports: 'Reports',
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        if (tab === 'users') loadUsers();
        if (tab === 'doctors') loadDoctors();
        if (tab === 'appointments') loadAppointments();
        if (tab === 'archive') loadArchivedAppointments();
        if (tab === 'activity-logs') {
            loadDashboard();
            loadRecentUsersForLogs();
        }
        if (tab === 'dashboard') {
            loadDashboard();
            loadArchivedAppointmentsCount();
            loadUpcomingAppointments();
            loadRecentUsersForLogs();
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/users', newUser);
            alert('User created successfully');
            setShowUserModal(false);
            setNewUser({ 
                name: '', email: '', password: '', role: 'patient', phone: '',
                specialization_id: '', license_number: '', years_of_experience: '',
                qualifications: '', consultation_fee: ''
            });
            loadUsers();
        } catch (error) {
            console.error('Failed to create user:', error);
            const errorMsg = error.response?.data?.errors 
                ? Object.values(error.response.data.errors).flat().join(', ')
                : error.response?.data?.message || 'Unknown error';
            alert('Failed to create user: ' + errorMsg);
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!confirm('Are you sure you want to delete this user?')) return;
        try {
            await api.delete(`/admin/users/${userId}`);
            alert('User deleted successfully');
            loadUsers();
        } catch (error) {
            console.error('Failed to delete user:', error);
            alert(error.response?.data?.message || 'Failed to delete user');
        }
    };

    const handleOpenEdit = (u) => {
        setEditUser({ id: u.id, name: u.name, email: u.email, password: '', phone: u.phone || '' });
        setShowEditModal(true);
    };

    const handleEditUser = async (e) => {
        e.preventDefault();
        try {
            const payload = { name: editUser.name, email: editUser.email, phone: editUser.phone };
            if (editUser.password) payload.password = editUser.password;
            await api.put(`/admin/users/${editUser.id}`, payload);
            alert('User updated successfully');
            setShowEditModal(false);
            loadUsers();
        } catch (error) {
            console.error('Failed to update user:', error);
            const errorMsg = error.response?.data?.errors
                ? Object.values(error.response.data.errors).flat().join(', ')
                : error.response?.data?.message || 'Unknown error';
            alert('Failed to update user: ' + errorMsg);
        }
    };

    const handleArchiveAppointment = async (appointmentId) => {
        if (!confirm('Archive this appointment?')) return;

        try {
            await api.put(`/admin/appointments/${appointmentId}/archive`);
            loadDashboard();
            loadArchivedAppointmentsCount();
            if (activeTab === 'appointments') {
                loadAppointments();
            }
            if (activeTab === 'archive') {
                loadArchivedAppointments();
            }
            if (activeTab === 'dashboard') {
                loadCalendarAppointments(calendarMonth);
                loadUpcomingAppointments();
            }
        } catch (error) {
            console.error('Failed to archive appointment:', error);
            alert(error.response?.data?.message || 'Failed to archive appointment');
        }
    };

    const handleUnarchiveAppointment = async (appointmentId) => {
        if (!confirm('Restore this archived appointment?')) return;

        try {
            await api.put(`/admin/appointments/${appointmentId}/unarchive`);
            loadArchivedAppointments();
            loadArchivedAppointmentsCount();
            loadDashboard();
        } catch (error) {
            console.error('Failed to restore appointment:', error);
            alert(error.response?.data?.message || 'Failed to restore appointment');
        }
    };

    if (loading) {
        return <div className="admin-dashboard__loading">Loading...</div>;
    }

    const dashboardRows = recentAppointments.slice(0, 4);
    const weekdayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const todayKey = new Date().toISOString().slice(0, 10);
    const monthLabel = calendarMonth.toLocaleDateString(undefined, {
        month: 'long',
        year: 'numeric',
    });

    const appointmentCountByDate = calendarAppointments.reduce((acc, apt) => {
        const key = toDateKey(apt.appointment_date);
        if (!key) return acc;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
    }, {});

    const firstDayOfMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
    const gridStartDate = new Date(firstDayOfMonth);
    gridStartDate.setDate(firstDayOfMonth.getDate() - firstDayOfMonth.getDay());

    const calendarDays = Array.from({ length: 42 }, (_, index) => {
        const date = new Date(gridStartDate);
        date.setDate(gridStartDate.getDate() + index);
        return {
            date,
            key: date.toISOString().slice(0, 10),
            inCurrentMonth: date.getMonth() === calendarMonth.getMonth(),
        };
    });

    const selectedDateAppointments = calendarAppointments
        .filter((appointment) => toDateKey(appointment.appointment_date) === selectedCalendarDate)
        .sort((a, b) => (a.appointment_time || '').localeCompare(b.appointment_time || ''));

    const activityLogs = [
        ...recentAppointments.slice(0, 8).map((appointment) => ({
            id: `apt-${appointment.id}`,
            createdAt: appointment.created_at,
            message: `${appointment.patient?.user?.name || 'Patient'} booked with Dr. ${appointment.doctor?.user?.name || '-'} (${(appointment.status || 'pending').toLowerCase()})`,
            type: 'appointment',
        })),
        ...recentUsersForLogs.slice(0, 8).map((createdUser) => ({
            id: `usr-${createdUser.id}`,
            createdAt: createdUser.created_at,
            message: `${createdUser.name || 'User'} account created as ${(createdUser.role || 'user').toLowerCase()}`,
            type: 'user',
        })),
    ]
        .filter((entry) => !!entry.createdAt)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 10);

    const filteredUsers = users
        .filter((u) => ['patient', 'doctor'].includes((u.role || '').toLowerCase()))
        .filter((u) => (userRoleFilter === 'all' ? true : u.role === userRoleFilter))
        .filter((u) => {
            const search = userSearch.trim().toLowerCase();
            if (!search) return true;
            return (u.name || '').toLowerCase().includes(search) || (u.email || '').toLowerCase().includes(search);
        });
    const sortedUsers = getSortedUsers(filteredUsers, userSort);
    const filteredDoctors = doctors.filter((d) => {
        const search = doctorSearch.trim().toLowerCase();
        if (!search) return true;
        return (d.name || '').toLowerCase().includes(search) || (d.email || '').toLowerCase().includes(search);
    });
    const visibleAppointments = getSortedAppointments(appointments, appointmentSort);
    const brandInitial = (user?.name || 'A').trim().charAt(0).toUpperCase();

    return (
        <div className="admin-dashboard">
            <aside className="admin-dashboard__sidebar">
                <div className="admin-dashboard__brand">
                    <span className="admin-dashboard__brand-avatar" aria-hidden="true">{brandInitial}</span>
                    <span className="admin-dashboard__brand-name">{user?.name || 'Admin'}</span>
                </div>
                <nav className="admin-dashboard__nav">
                    {navItems.map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => handleTabChange(tab.key)}
                            className={`admin-dashboard__nav-item ${activeTab === tab.key ? 'admin-dashboard__nav-item--active' : ''}`}
                        >
                            <span className="admin-dashboard__nav-icon" />
                            {tab.label}
                        </button>
                    ))}
                </nav>
                <button onClick={logout} className="admin-dashboard__logout-btn">
                    Logout
                </button>
            </aside>

            <main className="admin-dashboard__main">
                <header className="admin-dashboard__topbar">
                    <div>
                        <h1>{tabTitleMap[activeTab] || activeTab}</h1>
                        <p>Welcome, {user?.name || 'Admin'}</p>
                    </div>
                </header>

            {activeTab === 'dashboard' && (
                <>
                    <div className="admin-dashboard__stats-grid admin-dashboard__stats-grid--four">
                        <div className="admin-dashboard__kpi-card">
                            <div className="admin-dashboard__kpi-title">TOTAL USERS</div>
                            <div className="admin-dashboard__kpi-value">{formatCompact(stats.total_users)}</div>
                            <div className="admin-dashboard__kpi-subtitle">Total Users</div>
                            <div className="admin-dashboard__kpi-footer">
                                <svg viewBox="0 0 100 24" className="admin-dashboard__sparkline" aria-hidden="true">
                                    <polyline points="2,20 20,18 36,10 50,14 66,8 84,11 98,4" fill="none" />
                                </svg>
                                <span className="admin-dashboard__kpi-trend">+12% last week</span>
                            </div>
                        </div>

                        <div className="admin-dashboard__kpi-card">
                            <div className="admin-dashboard__kpi-title">PENDING APPOINTMENTS</div>
                            <div className="admin-dashboard__kpi-value">{stats.pending_appointments || 0}</div>
                            <div className="admin-dashboard__kpi-subtitle">Pending</div>
                            <div className="admin-dashboard__kpi-footer">
                                <svg viewBox="0 0 100 24" className="admin-dashboard__sparkline admin-dashboard__sparkline--orange" aria-hidden="true">
                                    <polyline points="2,20 22,20 34,11 50,16 66,14 82,10 98,8" fill="none" />
                                </svg>
                                <span className="admin-dashboard__kpi-trend admin-dashboard__kpi-trend--orange">+55% last week</span>
                            </div>
                        </div>

                        <div className="admin-dashboard__kpi-card">
                            <div className="admin-dashboard__kpi-title">COMPLETED APPOINTMENTS</div>
                            <div className="admin-dashboard__kpi-value">{stats.completed_appointments || 0}</div>
                            <div className="admin-dashboard__kpi-subtitle">Completed</div>
                            <div className="admin-dashboard__kpi-footer">
                                <svg viewBox="0 0 100 24" className="admin-dashboard__sparkline admin-dashboard__sparkline--green" aria-hidden="true">
                                    <polyline points="2,16 18,18 34,6 50,13 66,10 82,11 98,9" fill="none" />
                                </svg>
                                <span className="admin-dashboard__kpi-trend admin-dashboard__kpi-trend--green">+15% last week</span>
                            </div>
                        </div>

                        <div className="admin-dashboard__kpi-card">
                            <div className="admin-dashboard__kpi-title">ARCHIVED APPOINTMENTS</div>
                            <div className="admin-dashboard__kpi-value">{archivedAppointmentsCount}</div>
                            <div className="admin-dashboard__kpi-subtitle">Admin archive records</div>
                            <div className="admin-dashboard__kpi-footer">
                                <svg viewBox="0 0 100 24" className="admin-dashboard__sparkline" aria-hidden="true">
                                    <polyline points="2,18 22,17 38,15 54,13 70,12 84,10 98,9" fill="none" />
                                </svg>
                                <span className="admin-dashboard__kpi-trend">Managed archive</span>
                            </div>
                        </div>
                    </div>

                    <div className="admin-dashboard__content-grid">
                        <section className="admin-dashboard__content-card">
                            <div className="admin-dashboard__panel-title">RECENT APPOINTMENTS</div>
                            <div className="admin-dashboard__table-container">
                                <table className="admin-dashboard__table admin-dashboard__table--dashboard">
                                    <thead>
                                        <tr>
                                            <th>PATIENT NAME</th>
                                            <th>DOCTOR</th>
                                            <th>DATE</th>
                                            <th>TIME</th>
                                            <th>STATUS</th>
                                            <th>ACTIONS</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {dashboardRows.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" className="admin-dashboard__empty-row">No recent appointments</td>
                                            </tr>
                                        ) : (
                                            dashboardRows.map((apt) => (
                                                <tr key={apt.id}>
                                                    <td>{apt.patient?.user?.name || '-'}</td>
                                                    <td>Dr. {apt.doctor?.user?.name || '-'}</td>
                                                    <td>{formatDate(apt.appointment_date)}</td>
                                                    <td>{apt.time || '-'}</td>
                                                    <td>
                                                        <span className={getStatusClass(apt.status)}>
                                                            {apt.status || 'pending'}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <button type="button" className="admin-dashboard__action-btn">View</button>
                                                        <button
                                                            type="button"
                                                            className="admin-dashboard__action-btn admin-dashboard__action-btn--archive"
                                                            onClick={() => handleArchiveAppointment(apt.id)}
                                                        >
                                                            Archive
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        <section className="admin-dashboard__calendar-card">
                            <div className="admin-dashboard__calendar-header">
                                <h3>{monthLabel}</h3>
                                <div className="admin-dashboard__calendar-nav">
                                    <button
                                        type="button"
                                        className="admin-dashboard__calendar-nav-btn"
                                        onClick={() => setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))}
                                    >
                                        ‹
                                    </button>
                                    <button
                                        type="button"
                                        className="admin-dashboard__calendar-nav-btn"
                                        onClick={() => {
                                            const now = new Date();
                                            setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                                            setSelectedCalendarDate(now.toISOString().slice(0, 10));
                                        }}
                                    >
                                        Today
                                    </button>
                                    <button
                                        type="button"
                                        className="admin-dashboard__calendar-nav-btn"
                                        onClick={() => setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))}
                                    >
                                        ›
                                    </button>
                                </div>
                            </div>

                            <div className="admin-dashboard__calendar-weekdays">
                                {weekdayLabels.map((day) => (
                                    <div key={day} className="admin-dashboard__calendar-weekday">{day}</div>
                                ))}
                            </div>

                            <div className="admin-dashboard__calendar-grid">
                                {calendarDays.map((day) => {
                                    const isSelected = day.key === selectedCalendarDate;
                                    const isToday = day.key === todayKey;
                                    const count = appointmentCountByDate[day.key] || 0;

                                    return (
                                        <button
                                            type="button"
                                            key={day.key}
                                            onClick={() => setSelectedCalendarDate(day.key)}
                                            className={`admin-dashboard__calendar-day ${!day.inCurrentMonth ? 'admin-dashboard__calendar-day--outside' : ''} ${isSelected ? 'admin-dashboard__calendar-day--selected' : ''} ${isToday ? 'admin-dashboard__calendar-day--today' : ''} ${count > 0 ? 'admin-dashboard__calendar-day--has-events' : ''}`}
                                        >
                                            <span className="admin-dashboard__calendar-day-number">{day.date.getDate()}</span>
                                            {count > 0 && <span className="admin-dashboard__calendar-day-count">{count}</span>}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="admin-dashboard__calendar-appointments">
                                <h4>Appointments on {selectedCalendarDate}</h4>
                                {calendarLoading ? (
                                    <p className="admin-dashboard__calendar-empty">Loading appointments...</p>
                                ) : selectedDateAppointments.length === 0 ? (
                                    <p className="admin-dashboard__calendar-empty">No appointments for this date.</p>
                                ) : (
                                    <ul className="admin-dashboard__calendar-list">
                                        {selectedDateAppointments.map((appointment) => (
                                            <li key={appointment.id} className="admin-dashboard__calendar-item">
                                                <div>
                                                    <div className="admin-dashboard__calendar-item-time">{appointment.appointment_time || '-'}</div>
                                                    <div className="admin-dashboard__calendar-item-users">
                                                        {appointment.patient?.user?.name || '-'} with Dr. {appointment.doctor?.user?.name || '-'}
                                                    </div>
                                                </div>
                                                <span className={getStatusClass(appointment.status)}>
                                                    {appointment.status || 'pending'}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            <div className="admin-dashboard__calendar-upcoming">
                                <h4>Upcoming</h4>
                                {upcomingAppointments.length === 0 ? (
                                    <p className="admin-dashboard__calendar-empty">No upcoming appointments.</p>
                                ) : (
                                    <ul className="admin-dashboard__calendar-list">
                                        {upcomingAppointments.map((appointment) => (
                                            <li key={`upcoming-${appointment.id}`} className="admin-dashboard__calendar-item">
                                                <div>
                                                    <div className="admin-dashboard__calendar-item-time">
                                                        {formatDate(appointment.appointment_date)} {appointment.appointment_time || ''}
                                                    </div>
                                                    <div className="admin-dashboard__calendar-item-users">
                                                        {appointment.patient?.user?.name || '-'} with Dr. {appointment.doctor?.user?.name || '-'}
                                                    </div>
                                                </div>
                                                <span className={getStatusClass(appointment.status)}>
                                                    {appointment.status || 'pending'}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </section>
                    </div>

                </>
            )}

            {activeTab === 'activity-logs' && (
                <section className="admin-dashboard__content-card">
                    <div className="admin-dashboard__panel-title">ACTIVITY LOGS</div>
                    {activityLogs.length === 0 ? (
                        <p className="admin-dashboard__calendar-empty">No recent activity.</p>
                    ) : (
                        <ul className="admin-dashboard__activity-list">
                            {activityLogs.slice(0, 10).map((entry) => (
                                <li key={entry.id} className="admin-dashboard__activity-item">
                                    <span className={`admin-dashboard__activity-dot admin-dashboard__activity-dot--${entry.type}`} />
                                    <div className="admin-dashboard__activity-content">
                                        <p>{entry.message}</p>
                                        <small>{formatDateTime(entry.createdAt)}</small>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            )}

            {activeTab === 'users' && (
                <div className="admin-dashboard__content-card">
                    <div className="admin-dashboard__content-header">
                        <h3>Users Management</h3>
                        <button onClick={() => setShowUserModal(true)} className="admin-dashboard__btn-add">
                            + Add User
                        </button>
                    </div>
                    <div className="admin-dashboard__filters-row">
                        <input
                            type="text"
                            value={userSearch}
                            onChange={(e) => setUserSearch(e.target.value)}
                            className="admin-dashboard__filter-input"
                            placeholder="Search by name or email"
                        />
                        <select
                            value={userRoleFilter}
                            onChange={(e) => setUserRoleFilter(e.target.value)}
                            className="admin-dashboard__filter-select"
                        >
                            <option value="all">All (Patients + Doctors)</option>
                            <option value="patient">Patients only</option>
                            <option value="doctor">Doctors only</option>
                        </select>
                        <select
                            value={userSort}
                            onChange={(e) => setUserSort(e.target.value)}
                            className="admin-dashboard__filter-select"
                        >
                            <option value="newest">Newest first</option>
                            <option value="oldest">Oldest first</option>
                            <option value="name_asc">Name A-Z</option>
                            <option value="name_desc">Name Z-A</option>
                        </select>
                    </div>
                    <div className="admin-dashboard__table-container">
                        <table className="admin-dashboard__table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Phone</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="admin-dashboard__empty-row">No users found</td>
                                    </tr>
                                ) : (
                                    sortedUsers.map(user => (
                                        <tr key={user.id}>
                                            <td>{user.name}</td>
                                            <td>{user.email}</td>
                                            <td style={{ textTransform: 'capitalize' }}>{user.role}</td>
                                            <td>{user.phone || 'N/A'}</td>
                                            <td>
                                                <button
                                                    onClick={() => handleOpenEdit(user)}
                                                    className="admin-dashboard__btn-edit"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteUser(user.id)}
                                                    className="admin-dashboard__btn-delete"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'doctors' && (
                <div className="admin-dashboard__content-card">
                    <div className="admin-dashboard__content-header">
                        <h3>Doctors</h3>
                        <input
                            type="text"
                            value={doctorSearch}
                            onChange={(e) => setDoctorSearch(e.target.value)}
                            className="admin-dashboard__filter-input"
                            placeholder="Search doctor by name or email"
                        />
                    </div>
                    <div className="admin-dashboard__table-container">
                        <table className="admin-dashboard__table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Joined</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredDoctors.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="admin-dashboard__empty-row">No doctors found</td>
                                    </tr>
                                ) : (
                                    filteredDoctors.map((doctorItem) => (
                                        <tr key={doctorItem.id}>
                                            <td>{doctorItem.name}</td>
                                            <td>{doctorItem.email}</td>
                                            <td>{doctorItem.phone || 'N/A'}</td>
                                            <td>{formatDate(doctorItem.created_at)}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'appointments' && (
                <div className="admin-dashboard__content-card">
                    <div className="admin-dashboard__content-header">
                        <h3>Appointments</h3>
                        <button
                            type="button"
                            className="admin-dashboard__btn-add"
                            onClick={() => handleTabChange('archive')}
                        >
                            Open Archive
                        </button>
                    </div>
                    <div className="admin-dashboard__filters-row">
                        <select
                            value={appointmentStatusFilter}
                            onChange={(e) => {
                                const value = e.target.value;
                                setAppointmentStatusFilter(value);
                                loadAppointments(value);
                            }}
                            className="admin-dashboard__filter-select"
                        >
                            <option value="all">All statuses</option>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="rescheduled">Rescheduled</option>
                        </select>
                        <select
                            value={appointmentSort}
                            onChange={(e) => setAppointmentSort(e.target.value)}
                            className="admin-dashboard__filter-select"
                        >
                            <option value="date_desc">Date newest</option>
                            <option value="date_asc">Date oldest</option>
                            <option value="status_asc">Status A-Z</option>
                            <option value="status_desc">Status Z-A</option>
                        </select>
                    </div>
                    <div className="admin-dashboard__table-container">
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
                                {visibleAppointments.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="admin-dashboard__empty-row">No appointments found</td>
                                    </tr>
                                ) : (
                                    visibleAppointments.map((appointment) => (
                                        <tr key={appointment.id}>
                                            <td>{appointment.patient?.user?.name || '-'}</td>
                                            <td>Dr. {appointment.doctor?.user?.name || '-'}</td>
                                            <td>{formatDate(appointment.appointment_date)}</td>
                                            <td>{appointment.appointment_time || '-'}</td>
                                            <td>
                                                <span className={getStatusClass(appointment.status)}>
                                                    {appointment.status || 'pending'}
                                                </span>
                                            </td>
                                            <td>
                                                <button
                                                    type="button"
                                                    className="admin-dashboard__action-btn admin-dashboard__action-btn--archive"
                                                    onClick={() => handleArchiveAppointment(appointment.id)}
                                                >
                                                    Archive
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'archive' && (
                <div className="admin-dashboard__content-card">
                    <div className="admin-dashboard__content-header">
                        <h3>Archived Appointments</h3>
                    </div>
                    <div className="admin-dashboard__filters-row">
                        <select
                            value={archiveStatusFilter}
                            onChange={(e) => {
                                const value = e.target.value;
                                setArchiveStatusFilter(value);
                                loadArchivedAppointments(value);
                            }}
                            className="admin-dashboard__filter-select"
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
                            className="admin-dashboard__filter-select"
                        >
                            <option value="date_desc">Date newest</option>
                            <option value="date_asc">Date oldest</option>
                            <option value="status_asc">Status A-Z</option>
                            <option value="status_desc">Status Z-A</option>
                        </select>
                    </div>
                    <div className="admin-dashboard__table-container">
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
                                {getSortedAppointments(archivedAppointments, archiveSort).length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="admin-dashboard__empty-row">No archived appointments found</td>
                                    </tr>
                                ) : (
                                    getSortedAppointments(archivedAppointments, archiveSort).map((appointment) => (
                                        <tr key={`archived-${appointment.id}`}>
                                            <td>{appointment.patient?.user?.name || '-'}</td>
                                            <td>Dr. {appointment.doctor?.user?.name || '-'}</td>
                                            <td>{formatDate(appointment.appointment_date)}</td>
                                            <td>{appointment.appointment_time || '-'}</td>
                                            <td>
                                                <span className={getStatusClass(appointment.status)}>
                                                    {appointment.status || 'pending'}
                                                </span>
                                            </td>
                                            <td>
                                                <button
                                                    type="button"
                                                    className="admin-dashboard__action-btn"
                                                    onClick={() => handleUnarchiveAppointment(appointment.id)}
                                                >
                                                    Restore
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {(activeTab === 'settings' || activeTab === 'reports') && (
                <div className="admin-dashboard__placeholder">
                    <h3>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h3>
                    <p>This section is available in your admin panel.</p>
                </div>
            )}
            </main>

            {/* Edit User Modal */}
            {showEditModal && (
                <div className="modal__overlay" onClick={() => setShowEditModal(false)}>
                    <div className="modal__content" onClick={(e) => e.stopPropagation()}>
                        <h3>Edit User</h3>
                        <form onSubmit={handleEditUser}>
                            <div className="modal__form-group">
                                <label>Name</label>
                                <input
                                    type="text"
                                    value={editUser.name}
                                    onChange={(e) => setEditUser({...editUser, name: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="modal__form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    value={editUser.email}
                                    onChange={(e) => setEditUser({...editUser, email: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="modal__form-group">
                                <label>New Password <small>(leave blank to keep current)</small></label>
                                <input
                                    type="password"
                                    value={editUser.password}
                                    onChange={(e) => setEditUser({...editUser, password: e.target.value})}
                                    placeholder="Enter new password"
                                    minLength={8}
                                />
                                {editUser.password && editUser.password.length < 8 && (
                                    <small style={{ color: 'red' }}>Password must be at least 8 characters</small>
                                )}
                            </div>
                            <div className="modal__form-group">
                                <label>Phone</label>
                                <input
                                    type="tel"
                                    value={editUser.phone}
                                    onChange={(e) => setEditUser({...editUser, phone: e.target.value})}
                                />
                            </div>
                            <div className="modal__actions">
                                <button
                                    type="button"
                                    onClick={() => setShowEditModal(false)}
                                    className="modal__btn-cancel"
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="modal__btn-submit">
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Create User Modal */}
            {showUserModal && (
                <div className="modal__overlay" onClick={() => setShowUserModal(false)}>
                    <div className="modal__content" onClick={(e) => e.stopPropagation()}>
                        <h3>Create New User</h3>
                        <form onSubmit={handleCreateUser}>
                            <div className="modal__form-group">
                                <label>Name</label>
                                <input
                                    type="text"
                                    value={newUser.name}
                                    onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="modal__form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    value={newUser.email}
                                    onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="modal__form-group">
                                <label>Password</label>
                                <input
                                    type="password"
                                    value={newUser.password}
                                    onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="modal__form-group">
                                <label>Role</label>
                                <select
                                    value={newUser.role}
                                    onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                                >
                                    <option value="patient">Patient</option>
                                    <option value="doctor">Doctor</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div className="modal__form-group">
                                <label>Phone</label>
                                <input
                                    type="tel"
                                    value={newUser.phone}
                                    onChange={(e) => setNewUser({...newUser, phone: e.target.value})}
                                />
                            </div>

                            {/* Doctor-specific fields */}
                            {newUser.role === 'doctor' && (
                                <>
                                    <div className="modal__form-group">
                                        <label>Specialization *</label>
                                        <select
                                            value={newUser.specialization_id}
                                            onChange={(e) => setNewUser({...newUser, specialization_id: e.target.value})}
                                            required
                                        >
                                            <option value="">Select Specialization</option>
                                            {specializations.map(spec => (
                                                <option key={spec.id} value={spec.id}>{spec.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="modal__form-group">
                                        <label>License Number *</label>
                                        <input
                                            type="text"
                                            value={newUser.license_number}
                                            onChange={(e) => setNewUser({...newUser, license_number: e.target.value})}
                                            required
                                        />
                                    </div>
                                    <div className="modal__form-group">
                                        <label>Years of Experience</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={newUser.years_of_experience}
                                            onChange={(e) => setNewUser({...newUser, years_of_experience: e.target.value})}
                                        />
                                    </div>
                                    <div className="modal__form-group">
                                        <label>Qualifications</label>
                                        <textarea
                                            value={newUser.qualifications}
                                            onChange={(e) => setNewUser({...newUser, qualifications: e.target.value})}
                                            rows="3"
                                        />
                                    </div>
                                    <div className="modal__form-group">
                                        <label>Consultation Fee</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={newUser.consultation_fee}
                                            onChange={(e) => setNewUser({...newUser, consultation_fee: e.target.value})}
                                        />
                                    </div>
                                </>
                            )}

                            <div className="modal__actions">
                                <button
                                    type="button"
                                    onClick={() => setShowUserModal(false)}
                                    className="modal__btn-cancel"
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="modal__btn-submit">
                                    Create User
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminDashboard;
