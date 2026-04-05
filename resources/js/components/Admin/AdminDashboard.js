import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import Breadcrumbs from '../Common/Breadcrumbs';
import AdminDashboardTab from './tabs/AdminDashboardTab';
import AdminActivityLogsTab from './tabs/AdminActivityLogsTab';
import AdminUsersTab from './tabs/AdminUsersTab';
import AdminDoctorsTab from './tabs/AdminDoctorsTab';
import AdminSpecializationsTab from './tabs/AdminSpecializationsTab';
import AdminAppointmentsTab from './tabs/AdminAppointmentsTab';
import AdminArchiveTab from './tabs/AdminArchiveTab';
import AdminReportsTab from './tabs/AdminReportsTab';
import AdminSettingsTab from './tabs/AdminSettingsTab';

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
    const [globalMessage, setGlobalMessage] = useState('');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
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
    const [showSpecModal, setShowSpecModal] = useState(false);
    const [editingSpec, setEditingSpec] = useState(null);
    const [newSpec, setNewSpec] = useState({ name: '', description: '' });
    const [specLoading, setSpecLoading] = useState(false);
    const [specError, setSpecError] = useState('');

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
        { key: 'specializations', label: 'Specializations' },
        { key: 'appointments', label: 'Appointments' },
        { key: 'archive', label: 'Archive' },
        { key: 'activity-logs', label: 'Activity Logs' },
        { key: 'reports', label: 'Reports' },
    ];

    const tabTitleMap = {
        dashboard: 'Dashboard',
        users: 'Users',
        doctors: 'Doctors',
        specializations: 'Specializations',
        appointments: 'Appointments',
        archive: 'Archive',
        'activity-logs': 'Activity Logs',
        reports: 'Reports',
        settings: 'Settings',
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setIsSidebarOpen(false);
        if (tab === 'users') loadUsers();
        if (tab === 'doctors') loadDoctors();
        if (tab === 'specializations') loadSpecializations();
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
            setGlobalMessage('User created successfully');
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
            setGlobalMessage('User deleted successfully');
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
            setGlobalMessage('User updated successfully');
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
            const status = error?.response?.status;
            if (status === 404) {
                try {
                    await api.put(`/admin/appointments/${appointmentId}/archieve`);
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
                    return;
                } catch (fallbackError) {
                    console.error('Failed to archive appointment:', fallbackError);
                    alert(fallbackError.response?.data?.message || 'Failed to archive appointment');
                    return;
                }
            }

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

    const handleCreateSpecialization = async (e) => {
        e.preventDefault();
        if (!newSpec.name.trim()) {
            setSpecError('Specialization name is required');
            return;
        }

        try {
            await api.post('/admin/specializations', newSpec);
            loadSpecializations();
            setNewSpec({ name: '', description: '' });
            setShowSpecModal(false);
            setSpecError('');
        } catch (error) {
            console.error('Failed to create specialization:', error);
            setSpecError(error.response?.data?.message || 'Failed to create specialization');
        }
    };

    const handleEditSpecialization = async (e) => {
        e.preventDefault();
        if (!editingSpec.name.trim()) {
            setSpecError('Specialization name is required');
            return;
        }

        try {
            await api.put(`/admin/specializations/${editingSpec.id}`, {
                name: editingSpec.name,
                description: editingSpec.description || ''
            });
            loadSpecializations();
            setEditingSpec(null);
            setShowSpecModal(false);
            setSpecError('');
        } catch (error) {
            console.error('Failed to update specialization:', error);
            setSpecError(error.response?.data?.message || 'Failed to update specialization');
        }
    };

    const handleDeleteSpecialization = async (specId) => {
        if (!confirm('Delete this specialization?')) return;

        try {
            await api.delete(`/admin/specializations/${specId}`);
            loadSpecializations();
        } catch (error) {
            console.error('Failed to delete specialization:', error);
            alert(error.response?.data?.message || 'Failed to delete specialization');
        }
    };

    const handleOpenSpecForm = (spec = null) => {
        if (spec) {
            setEditingSpec({ ...spec });
        } else {
            setEditingSpec(null);
            setNewSpec({ name: '', description: '' });
        }
        setSpecError('');
        setShowSpecModal(true);
    };

    useEffect(() => {
        if (activeTab === 'specializations') {
            loadSpecializations();
        }
    }, [activeTab, loadSpecializations]);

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
            <aside className={`admin-dashboard__sidebar ${isSidebarOpen ? 'admin-dashboard__sidebar--open' : ''}`}>
                <div 
                    className="admin-dashboard__brand"
                    onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.click(); } }} onClick={() => handleTabChange('settings')}
                    style={{ cursor: 'pointer' }}
                    role="button"
                    tabIndex={0}
                    title="Profile & Settings"
                >
                    <span className="admin-dashboard__brand-avatar" aria-hidden="true">{brandInitial}</span>
                    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', marginLeft: '8px'}}>
                        <span className="admin-dashboard__brand-name" style={{fontWeight: 'bold', color: '#333'}}>{user?.name || 'Admin'}</span>
                        <span className="admin-dashboard__brand-role" style={{fontSize: '11px', color: '#888'}}>Administrator</span>
                    </div>
                </div>
                <nav className="admin-dashboard__nav" aria-label="Admin dashboard sections">
                    {navItems.map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => handleTabChange(tab.key)}
                            className={`admin-dashboard__nav-item ${activeTab === tab.key ? 'admin-dashboard__nav-item--active' : ''}`}
                            aria-current={activeTab === tab.key ? 'page' : undefined}
                        >
                            <span className="admin-dashboard__nav-icon" />
                            <span style={{flex: 1}}>{tab.label}</span>
                            {activeTab === tab.key && <span style={{marginLeft: 'auto', fontWeight: 'bold'}}>{'>'}</span>}
                        </button>
                    ))}
                </nav>
                <button type="button" onClick={logout} className="admin-dashboard__logout-btn" aria-label="Logout from admin account">
                    Logout
                </button>
            </aside>

            <main className="admin-dashboard__main" role="main">
                <header className="admin-dashboard__topbar">
                    <button
                        type="button"
                        className="admin-dashboard__sidebar-toggle"
                        aria-label="Toggle admin sidebar navigation"
                        aria-expanded={isSidebarOpen}
                        onClick={() => setIsSidebarOpen((prev) => !prev)}
                    >
                        ☰
                    </button>
                    <div>
                        <Breadcrumbs
                            items={[
                                { label: 'Home', to: '/admin/dashboard' },
                                { label: tabTitleMap[activeTab] || activeTab },
                            ]}
                        />
                        <h1>{tabTitleMap[activeTab] || activeTab}</h1>
                        <p>Welcome, {user?.name || 'Admin'}</p>
                    </div>
                    <button className="btn btn--primary" style={{ borderRadius: '20px', padding: '10px 20px', backgroundColor: '#2A7FFF', color: '#fff', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>+ Healthcare Operations</button>
                </header>
                {globalMessage && (<div className="alert alert--success" role="button" tabIndex={0} onKeyDown={(e)=>{if(e.key==='Enter') setGlobalMessage('');}} onClick={() => setGlobalMessage('')} style={{margin:'1rem', cursor: 'pointer'}}>{globalMessage}</div>)}

                {activeTab === 'dashboard' && (
                        <AdminDashboardTab
                        formatCompact={formatCompact}
                        stats={stats}
                        archivedAppointmentsCount={archivedAppointmentsCount}
                        dashboardRows={recentAppointments}
                        formatDate={formatDate}
                        getStatusClass={getStatusClass}
                        handleArchiveAppointment={handleArchiveAppointment}
                        handleTabChange={handleTabChange}
                        monthLabel={monthLabel}
                        setCalendarMonth={setCalendarMonth}
                        setSelectedCalendarDate={setSelectedCalendarDate}
                        weekdayLabels={weekdayLabels}
                        calendarDays={calendarDays}
                        selectedCalendarDate={selectedCalendarDate}
                        todayKey={todayKey}
                        appointmentCountByDate={appointmentCountByDate}
                        calendarLoading={calendarLoading}
                        selectedDateAppointments={selectedDateAppointments}
                        upcomingAppointments={upcomingAppointments}
                    />
                )}

                {activeTab === 'activity-logs' && (
                    <AdminActivityLogsTab activityLogs={activityLogs} formatDateTime={formatDateTime} />
                )}

                {activeTab === 'users' && (
                    <AdminUsersTab
                        setShowUserModal={setShowUserModal}
                        userSearch={userSearch}
                        setUserSearch={setUserSearch}
                        userRoleFilter={userRoleFilter}
                        setUserRoleFilter={setUserRoleFilter}
                        userSort={userSort}
                        setUserSort={setUserSort}
                        sortedUsers={sortedUsers}
                        handleOpenEdit={handleOpenEdit}
                        handleDeleteUser={handleDeleteUser}
                    />
                )}

                {activeTab === 'doctors' && (
                    <AdminDoctorsTab
                        doctorSearch={doctorSearch}
                        setDoctorSearch={setDoctorSearch}
                        filteredDoctors={filteredDoctors}
                        formatDate={formatDate}
                    />
                )}

                {activeTab === 'specializations' && (
                    <AdminSpecializationsTab
                        handleOpenSpecForm={handleOpenSpecForm}
                        specError={specError}
                        setSpecError={setSpecError}
                        specLoading={specLoading}
                        specializations={specializations}
                        formatDate={formatDate}
                        handleDeleteSpecialization={handleDeleteSpecialization}
                        showSpecModal={showSpecModal}
                        setShowSpecModal={setShowSpecModal}
                        editingSpec={editingSpec}
                        handleEditSpecialization={handleEditSpecialization}
                        handleCreateSpecialization={handleCreateSpecialization}
                        setEditingSpec={setEditingSpec}
                        newSpec={newSpec}
                        setNewSpec={setNewSpec}
                    />
                )}

                {activeTab === 'appointments' && (
                    <AdminAppointmentsTab
                        handleTabChange={handleTabChange}
                        appointmentStatusFilter={appointmentStatusFilter}
                        setAppointmentStatusFilter={setAppointmentStatusFilter}
                        loadAppointments={loadAppointments}
                        appointmentSort={appointmentSort}
                        setAppointmentSort={setAppointmentSort}
                        visibleAppointments={visibleAppointments}
                        formatDate={formatDate}
                        getStatusClass={getStatusClass}
                        handleArchiveAppointment={handleArchiveAppointment}
                    />
                )}

                {activeTab === 'archive' && (
                    <AdminArchiveTab
                        archiveStatusFilter={archiveStatusFilter}
                        setArchiveStatusFilter={setArchiveStatusFilter}
                        loadArchivedAppointments={loadArchivedAppointments}
                        archiveSort={archiveSort}
                        setArchiveSort={setArchiveSort}
                        getSortedAppointments={getSortedAppointments}
                        archivedAppointments={archivedAppointments}
                        formatDate={formatDate}
                        getStatusClass={getStatusClass}
                        handleUnarchiveAppointment={handleUnarchiveAppointment}
                    />
                )}

                {activeTab === 'reports' && (
                    <AdminReportsTab
                        appointments={appointments}
                        archivedAppointmentsCount={archivedAppointmentsCount}
                        doctors={doctors}
                        users={users}
                    />
                )}

                {activeTab === 'settings' && <AdminSettingsTab />}
            </main>

            {/* Edit User Modal */}
            {showEditModal && (
                <div className="modal__overlay" onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.click(); } }} onClick={() => setShowEditModal(false)} role="button" tabIndex={0}>
                    <div className="modal__content" onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.click(); } }} onClick={(e) => e.stopPropagation()} role="button" tabIndex={0}>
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
                <div className="modal__overlay" onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.click(); } }} onClick={() => setShowUserModal(false)} role="button" tabIndex={0}>
                    <div className="modal__content" onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.click(); } }} onClick={(e) => e.stopPropagation()} role="button" tabIndex={0}>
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


