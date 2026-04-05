import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Breadcrumbs from '../Common/Breadcrumbs';
import PatientOverviewTab from './tabs/PatientOverviewTab';
import PatientBookingTab from './tabs/PatientBookingTab';
import PatientProfileTab from './tabs/PatientProfileTab';
import PatientSettingsTab from './tabs/PatientSettingsTab';

function PatientDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [specializations, setSpecializations] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [filter, setFilter] = useState('all');
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [showDetails, setShowDetails] = useState(false);
    const [bookingSubmitting, setBookingSubmitting] = useState(false);
    const [bookingSlotsLoading, setBookingSlotsLoading] = useState(false);
    const [bookingAvailableSlots, setBookingAvailableSlots] = useState([]);
    const [calendarAvailabilityLoading, setCalendarAvailabilityLoading] = useState(false);
    const [calendarAvailabilityByDate, setCalendarAvailabilityByDate] = useState({});
    const [bookingError, setBookingError] = useState('');
    const [bookingSuccess, setBookingSuccess] = useState('');
    const [editingBookingId, setEditingBookingId] = useState(null);
    const [bookingForm, setBookingForm] = useState({
        specialization_id: '',
        doctor_id: '',
        appointment_date: '',
        appointment_time: '',
        reason: '',
    });
    const [isCalendarSlotLocked, setIsCalendarSlotLocked] = useState(false);
    const [bookingCalendarMonth, setBookingCalendarMonth] = useState(() => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), 1);
    });
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileError, setProfileError] = useState('');
    const [profileSuccess, setProfileSuccess] = useState('');
    const [profileData, setProfileData] = useState({
        phone: user?.phone || '',
        blood_group: user?.patient?.blood_group || '',
        medical_history: user?.patient?.medical_history || '',
        allergies: user?.patient?.allergies || '',
        emergency_contact_name: user?.patient?.emergency_contact_name || '',
        emergency_contact_phone: user?.patient?.emergency_contact_phone || '',
    });
    const isDashboardFetchingRef = useRef(false);
    const isSpecializationsFetchingRef = useRef(false);
    const isDoctorsFetchingRef = useRef(false);
    const lastSlotsParamsRef = useRef('');
    const accessForbiddenRef = useRef(false);

    const getApiErrorMessage = (error, fallbackMessage) => {
        if (!error?.response) {
            return 'Network issue detected. Please check your connection and try again.';
        }

        const apiMessage = error.response?.data?.message;
        const validationErrors = error.response?.data?.errors
            ? Object.values(error.response.data.errors).flat().join(', ')
            : '';

        return validationErrors || apiMessage || fallbackMessage;
    };

    const formatTime12Hour = React.useCallback((timeValue) => {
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
    }, []);

    const isScheduleAvailable = React.useCallback((schedule) => (
        schedule?.is_available === true
        || schedule?.is_available === 1
        || schedule?.is_available === '1'
    ), []);

    const getLocalDateKey = React.useCallback((date) => {
        if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }, []);

    const redirectByRole = useCallback((role) => {
        if (role === 'doctor') {
            navigate('/doctor/dashboard', { replace: true });
            return;
        }

        if (role === 'admin') {
            navigate('/admin/dashboard', { replace: true });
            return;
        }

        if (role === 'patient') {
            navigate('/patient/setup', { replace: true });
            return;
        }

        navigate('/login', { replace: true });
    }, [navigate]);

    const handleForbiddenAccess = useCallback(async () => {
        accessForbiddenRef.current = true;

        try {
            const response = await api.get('/user');
            const role = response.data?.user?.role;
            redirectByRole(role);
        } catch (error) {
            await logout();
            navigate('/login', { replace: true });
        }
    }, [logout, navigate, redirectByRole]);

    const loadDashboardData = useCallback(async (withLoading = true) => {
        if (accessForbiddenRef.current || isDashboardFetchingRef.current) {
            return;
        }

        try {
            isDashboardFetchingRef.current = true;

            if (withLoading) {
                setLoading(true);
            }
            const [appointmentsRes, dashboardRes] = await Promise.all([
                api.get('/patient/appointments'),
                api.get('/patient/dashboard')
            ]);
            setAppointments(appointmentsRes.data.data || []);
            setStats(dashboardRes.data.data?.stats || {});
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
            if (error.response?.status === 403) {
                await handleForbiddenAccess();
            }
        } finally {
            if (withLoading) {
                setLoading(false);
            }
            isDashboardFetchingRef.current = false;
        }
    }, [handleForbiddenAccess]);

    const loadSpecializations = useCallback(async () => {
        if (isSpecializationsFetchingRef.current) {
            return;
        }

        try {
            isSpecializationsFetchingRef.current = true;
            const response = await api.get('/specializations');
            setSpecializations(response.data.data || []);
        } catch (error) {
            console.error('Failed to load specializations:', error);
        } finally {
            isSpecializationsFetchingRef.current = false;
        }
    }, []);

    const loadDoctors = useCallback(async (specializationId = null) => {
        if (isDoctorsFetchingRef.current) {
            return;
        }

        try {
            isDoctorsFetchingRef.current = true;
            const params = {};
            if (specializationId) {
                params.specialization_id = specializationId;
            }
            const response = await api.get('/doctors', { params });
            setDoctors(response.data.data || []);
        } catch (error) {
            console.error('Failed to load doctors:', error);
            setBookingError('Unable to load doctors right now. Please retry.');
        } finally {
            isDoctorsFetchingRef.current = false;
        }
    }, []);

    const loadBookingAvailableSlots = useCallback(async (doctorId, appointmentDate) => {
        const currentParamsKey = `${doctorId || ''}:${appointmentDate || ''}`;
        if (!doctorId || !appointmentDate || lastSlotsParamsRef.current === currentParamsKey) {
            return;
        }

        try {
            lastSlotsParamsRef.current = currentParamsKey;
            setBookingSlotsLoading(true);
            const response = await api.get(`/doctors/${doctorId}/availability`, {
                params: { date: appointmentDate },
            });

            const rawSlots = response.data.data || [];
            const toMinutes = (slot) => {
                const [hours, minutes] = String(slot).split(':').map(Number);
                return (hours * 60) + minutes;
            };

            const uniqueSortedSlots = [...new Set(rawSlots)].sort((a, b) => toMinutes(a) - toMinutes(b));

            setBookingAvailableSlots(uniqueSortedSlots);
        } catch (error) {
            console.error('Failed to load booking slots:', error);
            setBookingAvailableSlots([]);
            setBookingError(getApiErrorMessage(error, 'Unable to load available time slots for this date.'));
        } finally {
            setBookingSlotsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDashboardData();

        const refreshDashboard = () => {
            loadDashboardData(false);
        };

        const handleVisibilityChange = () => {
            if (!document.hidden) {
                refreshDashboard();
            }
        };

        const intervalId = setInterval(() => {
            if (!document.hidden) {
                loadDashboardData(false);
            }
        }, 30000);

        window.addEventListener('focus', refreshDashboard);
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            clearInterval(intervalId);
            window.removeEventListener('focus', refreshDashboard);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [loadDashboardData]);

    useEffect(() => {
        if (activeTab !== 'booking') {
            return;
        }

        if (specializations.length === 0) {
            loadSpecializations();
        }

        if (doctors.length === 0) {
            loadDoctors(bookingForm.specialization_id || null);
        }
    }, [activeTab, specializations.length, doctors.length, bookingForm.specialization_id, loadSpecializations, loadDoctors]);

    useEffect(() => {
        if (!bookingForm.doctor_id || !bookingForm.appointment_date) {
            lastSlotsParamsRef.current = '';
            setBookingAvailableSlots([]);
            return;
        }

        loadBookingAvailableSlots(bookingForm.doctor_id, bookingForm.appointment_date);
    }, [bookingForm.doctor_id, bookingForm.appointment_date, loadBookingAvailableSlots]);

    useEffect(() => {
        if (activeTab !== 'booking' || doctors.length === 0) {
            return;
        }

        loadCalendarAvailability();
    }, [activeTab, bookingCalendarMonth, doctors, bookingForm.specialization_id]);

    const handleCancelAppointment = React.useCallback(async (appointmentId) => {
        if (!confirm('Are you sure you want to cancel this appointment?')) return;

        try {
            await api.delete(`/patient/appointments/${appointmentId}`);
            await loadDashboardData();
            setBookingError('');
            setBookingSuccess('Appointment cancelled successfully.');
        } catch (error) {
            console.error('Failed to cancel appointment:', error);
            setBookingSuccess('');
            setBookingError('Failed to cancel appointment. It may have already been processed.');
        }
    }, [loadDashboardData]);

    const handleBookAppointment = React.useCallback(() => {
        setActiveTab('booking');
    }, []);

    const handleProfileFieldChange = React.useCallback((field, value) => {
        setProfileData(prev => ({ ...prev, [field]: value }));
        setProfileError('');
        setProfileSuccess('');
    }, []);

    const handleProfileSubmit = React.useCallback(async (e) => {
        e.preventDefault();
        setProfileLoading(true);
        setProfileError('');
        setProfileSuccess('');

        try {
            await api.put('/patient/profile', profileData);
            setProfileSuccess('Profile updated successfully');
            loadDashboardData();
            setTimeout(() => setProfileSuccess(''), 3000);
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to update profile';
            setProfileError(message);
        } finally {
            setProfileLoading(false);
        }
    }, [profileData, loadDashboardData]);

    const resetBookingForm = React.useCallback((preserveFeedback = false) => {
        setEditingBookingId(null);
        setBookingForm({
            specialization_id: '',
            doctor_id: '',
            appointment_date: '',
            appointment_time: '',
            reason: '',
        });
        setBookingAvailableSlots([]);
        if (!preserveFeedback) {
            setBookingError('');
            setBookingSuccess('');
        }
        setIsCalendarSlotLocked(false);
    }, []);

    const handleBookingSpecializationChange = React.useCallback(async (value) => {
        setBookingError('');
        setBookingSuccess('');
        setBookingForm((prev) => ({ ...prev, specialization_id: value, doctor_id: '', appointment_date: '', appointment_time: '' }));
        setBookingAvailableSlots([]);
        setCalendarAvailabilityByDate({});
        setIsCalendarSlotLocked(false);
        await loadDoctors(value || null);
    }, [loadDoctors]);

    const handleBookingFieldChange = React.useCallback((field, value) => {
        if (field === 'doctor_id' || field === 'appointment_date' || field === 'appointment_time') {
            setIsCalendarSlotLocked(false);
        }

        setBookingForm((prev) => {
            if (field === 'doctor_id') {
                return { ...prev, doctor_id: value, appointment_date: '', appointment_time: '' };
            }
            if (field === 'appointment_date') {
                return { ...prev, appointment_date: value, appointment_time: '' };
            }
            return { ...prev, [field]: value };
        });
    }, []);

    const handleBookingDateSelect = React.useCallback((dateKey) => {
        setBookingError('');
        handleBookingFieldChange('appointment_date', dateKey);
    }, [handleBookingFieldChange]);

    const handleAvailableSlotClick = React.useCallback((slot) => {
        setBookingError('');
        setIsCalendarSlotLocked(true);

        setBookingForm((prev) => ({
            ...prev,
            doctor_id: `${slot.doctorId}`,
            appointment_date: prev.appointment_date || '',
            appointment_time: slot.time,
        }));
    }, []);

    const handleUnlockSlotSelection = React.useCallback(() => {
        setIsCalendarSlotLocked(false);
    }, []);

    const loadCalendarAvailability = async () => {
        try {
            setCalendarAvailabilityLoading(true);

            const selectedSpecializationId = String(bookingForm.specialization_id || '');
            const doctorsForCalendar = doctors.filter((doctor) => {
                if (!selectedSpecializationId) return true;
                return String(doctor.specialization_id) === selectedSpecializationId;
            });

            if (doctorsForCalendar.length === 0) {
                setCalendarAvailabilityByDate({});
                return;
            }

            const firstDayOfMonth = new Date(bookingCalendarMonth.getFullYear(), bookingCalendarMonth.getMonth(), 1);
            const lastDayOfMonth = new Date(bookingCalendarMonth.getFullYear(), bookingCalendarMonth.getMonth() + 1, 0);
            const datesInMonth = [];
            const cursor = new Date(firstDayOfMonth);

            while (cursor <= lastDayOfMonth) {
                const dateKey = getLocalDateKey(cursor);
                if (dateKey >= getLocalDateKey(new Date())) {
                    datesInMonth.push(dateKey);
                }
                cursor.setDate(cursor.getDate() + 1);
            }

            const requests = [];
            datesInMonth.forEach((dateKey) => {
                doctorsForCalendar.forEach((doctor) => {
                    requests.push(
                        api.get(`/doctors/${doctor.id}/availability`, { params: { date: dateKey } })
                            .then((response) => ({ dateKey, doctor, slots: response.data.data || [] }))
                            .catch(() => ({ dateKey, doctor, slots: [] }))
                    );
                });
            });

            const results = await Promise.all(requests);
            const availabilityMap = {};

            results.forEach(({ dateKey, doctor, slots }) => {
                if (!availabilityMap[dateKey]) {
                    availabilityMap[dateKey] = [];
                }

                slots.forEach((slot) => {
                    availabilityMap[dateKey].push({
                        doctorId: doctor.id,
                        doctorName: doctor.user?.name || 'Doctor',
                        time: slot,
                        specializationName: doctor.specialization?.name || '-',
                    });
                });
            });

            Object.keys(availabilityMap).forEach((dateKey) => {
                availabilityMap[dateKey].sort((a, b) => (a.time || '').localeCompare(b.time || ''));
            });

            setCalendarAvailabilityByDate(availabilityMap);
        } catch (error) {
            console.error('Failed to load calendar availability:', error);
            setCalendarAvailabilityByDate({});
            setBookingError(getApiErrorMessage(error, 'Could not refresh calendar availability. Please retry.'));
        } finally {
            setCalendarAvailabilityLoading(false);
        }
    };

    const handleRefreshBookingSlots = React.useCallback(() => {
        if (!bookingForm.doctor_id || !bookingForm.appointment_date) {
            return;
        }

        lastSlotsParamsRef.current = '';
        loadBookingAvailableSlots(bookingForm.doctor_id, bookingForm.appointment_date);
    }, [bookingForm.doctor_id, bookingForm.appointment_date, loadBookingAvailableSlots]);

    const handleRefreshCalendarAvailability = React.useCallback(() => {
        loadCalendarAvailability();
    }, [loadCalendarAvailability]);

    const handleBookingSubmit = React.useCallback(async (e) => {
        e.preventDefault();
        setBookingError('');
        setBookingSuccess('');
        setBookingSubmitting(true);

        try {
            if (editingBookingId) {
                await api.put(`/patient/appointments/${editingBookingId}`, {
                    appointment_date: bookingForm.appointment_date,
                    appointment_time: bookingForm.appointment_time,
                    reason: bookingForm.reason,
                });
                setBookingSuccess('Appointment request updated. Status remains pending until doctor approval.');
            } else {
                await api.post('/patient/appointments/book', {
                    doctor_id: bookingForm.doctor_id,
                    appointment_date: bookingForm.appointment_date,
                    appointment_time: bookingForm.appointment_time,
                    reason: bookingForm.reason,
                });
                setBookingSuccess('Appointment request sent. Waiting for doctor approval.');
            }

            await loadDashboardData();
            resetBookingForm(true);
        } catch (error) {
            setBookingError(getApiErrorMessage(error, 'Failed to save booking. Please retry.'));
        } finally {
            setBookingSubmitting(false);
        }
    }, [editingBookingId, bookingForm, loadDashboardData, resetBookingForm]);

    const handleEditBooking = async (appointment) => {
        const specializationId = `${appointment.doctor?.specialization_id || ''}`;
        await loadDoctors(specializationId || null);
        setEditingBookingId(appointment.id);
        setBookingForm({
            specialization_id: specializationId,
            doctor_id: `${appointment.doctor_id || ''}`,
            appointment_date: formatDate(appointment.appointment_date),
            appointment_time: appointment.appointment_time || '',
            reason: appointment.reason || '',
        });
        setActiveTab('booking');
        setBookingError('');
        setBookingSuccess('');
    };

    const filteredAppointments = React.useMemo(() => {
        return appointments.filter((appointment) => {
            if (filter === 'all') return true;
            return appointment.status === filter;
        });
    }, [appointments, filter]);

    const viewDetails = React.useCallback((appointment) => {
        setSelectedAppointment(appointment);
        setShowDetails(true);
    }, []);

    const formatDate = React.useCallback((dateValue) => {
        if (!dateValue) return '-';
        if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dateValue)) {
            return dateValue.slice(0, 10);
        }
        const parsedDate = new Date(dateValue);
        if (Number.isNaN(parsedDate.getTime())) return '-';
        return getLocalDateKey(parsedDate);
    }, [getLocalDateKey]);

    const upcomingAppointments = React.useMemo(() => {
        return [...appointments]
            .filter((appointment) => ['pending', 'confirmed', 'rescheduled'].includes((appointment.status || '').toLowerCase()))
            .sort((a, b) => {
                const aDate = new Date(`${formatDate(a.appointment_date)}T${a.appointment_time || '00:00:00'}`);
                const bDate = new Date(`${formatDate(b.appointment_date)}T${b.appointment_time || '00:00:00'}`);
                return aDate - bDate;
            })
            .slice(0, 6);
    }, [appointments, formatDate]);

    const brandInitial = (user?.name || 'P').trim().charAt(0).toUpperCase();
    const topTitle = activeTab === 'booking' ? 'Booking' : activeTab === 'profile' ? 'Profile' : activeTab === 'settings' ? 'Settings' : 'Patient Dashboard';
    const topSubtitle = activeTab === 'booking'
        ? 'Create, modify, and cancel your bookings'
        : activeTab === 'profile'
        ? 'View and manage your personal and medical information'
        : activeTab === 'settings'
        ? 'Manage account preferences and system options'
        : `Welcome, ${user?.name || 'Patient'}!`;
    const topBreadcrumbs = activeTab === 'booking'
        ? [{ label: 'Home', to: '/patient/dashboard' }, { label: 'Booking' }]
        : activeTab === 'profile'
        ? [{ label: 'Home', to: '/patient/dashboard' }, { label: 'Profile' }]
        : activeTab === 'settings'
        ? [{ label: 'Home', to: '/patient/dashboard' }, { label: 'Settings' }]
        : [{ label: 'Home', to: '/patient/dashboard' }, { label: 'Dashboard' }];

    const todayDateKey = getLocalDateKey(new Date());
    const selectedBookingDoctor = React.useMemo(() => {
        return doctors.find((doctor) => String(doctor.id) === String(bookingForm.doctor_id));
    }, [doctors, bookingForm.doctor_id]);

    const availableBookingWeekdayNames = React.useMemo(() => {
        return (selectedBookingDoctor?.schedules || [])
            .filter((schedule) => isScheduleAvailable(schedule))
            .map((schedule) => schedule.day_of_week);
    }, [selectedBookingDoctor]);

    const bookingMonthLabel = bookingCalendarMonth.toLocaleDateString(undefined, {
        month: 'long',
        year: 'numeric',
    });

    const availableAppointmentCountByDate = React.useMemo(() => {
        return Object.keys(calendarAvailabilityByDate).reduce((acc, key) => {
            acc[key] = (calendarAvailabilityByDate[key] || []).length;
            return acc;
        }, {});
    }, [calendarAvailabilityByDate]);

    const bookingCalendarDays = React.useMemo(() => {
        const bookingFirstDayOfMonth = new Date(bookingCalendarMonth.getFullYear(), bookingCalendarMonth.getMonth(), 1);
        const bookingGridStartDate = new Date(bookingFirstDayOfMonth);
        bookingGridStartDate.setDate(bookingFirstDayOfMonth.getDate() - bookingFirstDayOfMonth.getDay());

        return Array.from({ length: 42 }, (_, index) => {
            const date = new Date(bookingGridStartDate);
            date.setDate(bookingGridStartDate.getDate() + index);
            const key = getLocalDateKey(date);
            return {
                date,
                key,
                inCurrentMonth: date.getMonth() === bookingCalendarMonth.getMonth(),
                isPast: key < todayDateKey,
            };
        });
    }, [bookingCalendarMonth, todayDateKey]);

    const availableAppointmentsOnSelectedBookingDate = React.useMemo(() => {
        return calendarAvailabilityByDate[bookingForm.appointment_date] || [];
    }, [calendarAvailabilityByDate, bookingForm.appointment_date]);

    return (
        <div className="patient-dashboard">
            <aside className={`patient-dashboard__sidebar ${isSidebarOpen ? 'patient-dashboard__sidebar--open' : ''}`}>
                <div 
                    className="patient-dashboard__brand"
                    onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.click(); } }} onClick={() => {
                        setActiveTab('profile');
                        setIsSidebarOpen(false);
                    }}
                    style={{ cursor: 'pointer' }}
                    role="button"
                    tabIndex={0}
                    title="View Profile & Settings"
                >
                    <span className="patient-dashboard__brand-avatar" aria-hidden="true">{brandInitial}</span>
                    <span className="patient-dashboard__brand-name">{user?.name || 'Patient'}</span>
                </div>

                <nav className="patient-dashboard__nav" aria-label="Patient dashboard sections">
                    <button
                        type="button"
                        className={`patient-dashboard__nav-item ${activeTab === 'dashboard' ? 'patient-dashboard__nav-item--active' : ''}`}
                        onClick={() => {
                            setActiveTab('dashboard');
                            setIsSidebarOpen(false);
                        }}
                        aria-current={activeTab === 'dashboard' ? 'page' : undefined}
                    >
                        <span className="patient-dashboard__nav-icon" />
                        Dashboard
                    </button>
                    <button
                        type="button"
                        className={`patient-dashboard__nav-item ${activeTab === 'booking' ? 'patient-dashboard__nav-item--active' : ''}`}
                        onClick={() => {
                            setActiveTab('booking');
                            setIsSidebarOpen(false);
                        }}
                        aria-current={activeTab === 'booking' ? 'page' : undefined}
                    >
                        <span className="patient-dashboard__nav-icon" />
                        Booking
                    </button>
                </nav>

                <button type="button" onClick={logout} className="patient-dashboard__logout-btn" aria-label="Logout from patient account">Logout</button>
            </aside>

            <main className="patient-dashboard__main" role="main">
                <header className="patient-dashboard__topbar">
                    <button
                        type="button"
                        className="patient-dashboard__sidebar-toggle"
                        aria-label="Toggle patient sidebar navigation"
                        aria-expanded={isSidebarOpen}
                        onClick={() => setIsSidebarOpen((prev) => !prev)}
                    >
                        ☰
                    </button>
                    <div>
                        <Breadcrumbs items={topBreadcrumbs} />
                        <h1>{topTitle}</h1>
                        <p>{topSubtitle}</p>
                    </div>
                        <span className="care-theme-tag">Patient Care</span>
                </header>

                {activeTab === 'dashboard' && (
                    <PatientOverviewTab
                        stats={stats}
                        loading={loading}
                        filteredAppointments={filteredAppointments}
                        upcomingAppointments={upcomingAppointments}
                        filter={filter}
                        setFilter={setFilter}
                        handleBookAppointment={handleBookAppointment}
                        viewDetails={viewDetails}
                        handleCancelAppointment={handleCancelAppointment}
                        formatDate={formatDate}
                        formatTime12Hour={formatTime12Hour}
                    />
                )}

                {activeTab === 'booking' && (
                    <PatientBookingTab
                        editingBookingId={editingBookingId}
                        resetBookingForm={resetBookingForm}
                        bookingError={bookingError}
                        setBookingError={setBookingError}
                        bookingSuccess={bookingSuccess}
                        setBookingSuccess={setBookingSuccess}
                        handleBookingSubmit={handleBookingSubmit}
                        bookingForm={bookingForm}
                        handleBookingSpecializationChange={handleBookingSpecializationChange}
                        handleBookingFieldChange={handleBookingFieldChange}
                        specializations={specializations}
                        doctors={doctors}
                        availableBookingWeekdayNames={availableBookingWeekdayNames}
                        bookingSlotsLoading={bookingSlotsLoading}
                        bookingAvailableSlots={bookingAvailableSlots}
                        isCalendarSlotLocked={isCalendarSlotLocked}
                        formatTime12Hour={formatTime12Hour}
                        handleUnlockSlotSelection={handleUnlockSlotSelection}
                        bookingSubmitting={bookingSubmitting}
                        bookingMonthLabel={bookingMonthLabel}
                        setBookingCalendarMonth={setBookingCalendarMonth}
                        handleBookingDateSelect={handleBookingDateSelect}
                        todayDateKey={todayDateKey}
                        bookingCalendarDays={bookingCalendarDays}
                        availableAppointmentCountByDate={availableAppointmentCountByDate}
                        calendarAvailabilityLoading={calendarAvailabilityLoading}
                        availableAppointmentsOnSelectedBookingDate={availableAppointmentsOnSelectedBookingDate}
                        handleAvailableSlotClick={handleAvailableSlotClick}
                        handleRefreshBookingSlots={handleRefreshBookingSlots}
                        handleRefreshCalendarAvailability={handleRefreshCalendarAvailability}
                        appointments={appointments}
                        formatDate={formatDate}
                        handleEditBooking={handleEditBooking}
                        handleCancelAppointment={handleCancelAppointment}
                    />
                )}

                {activeTab === 'profile' && (
                    <PatientProfileTab
                        profileError={profileError}
                        setProfileError={setProfileError}
                        profileSuccess={profileSuccess}
                        setProfileSuccess={setProfileSuccess}
                        handleProfileSubmit={handleProfileSubmit}
                        profileData={profileData}
                        handleProfileFieldChange={handleProfileFieldChange}
                        profileLoading={profileLoading}
                    />
                )}

                {activeTab === 'settings' && (
                    <PatientSettingsTab />
                )}
            </main>

            {showDetails && selectedAppointment && (
                <div className="modal__overlay" onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.click(); } }} onClick={() => setShowDetails(false)} role="button" tabIndex={0}>
                    <div className="modal__content" onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.click(); } }} onClick={(e) => e.stopPropagation()} role="button" tabIndex={0}>
                        <h3>Appointment Details</h3>
                        <div className="patient-dashboard__modal-details">
                            <p><strong>Doctor:</strong> Dr. {selectedAppointment.doctor?.user?.name}</p>
                            <p><strong>Specialization:</strong> {selectedAppointment.doctor?.specialization?.name}</p>
                            <p><strong>Date:</strong> {new Date(selectedAppointment.appointment_date).toLocaleDateString()}</p>
                            <p><strong>Time:</strong> {formatTime12Hour(selectedAppointment.appointment_time)}</p>
                            <p><strong>Status:</strong> <span style={{ textTransform: 'capitalize' }}>{selectedAppointment.status}</span></p>
                            {selectedAppointment.reason && <p><strong>Reason:</strong> {selectedAppointment.reason}</p>}
                            {selectedAppointment.notes && <p><strong>Doctor's Notes:</strong> {selectedAppointment.notes}</p>}
                            {selectedAppointment.diagnosis && <p><strong>Diagnosis:</strong> {selectedAppointment.diagnosis}</p>}
                            {selectedAppointment.prescription && <p><strong>Prescription:</strong> {selectedAppointment.prescription}</p>}
                        </div>
                        <button onClick={() => setShowDetails(false)} className="modal__btn-close">Close</button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PatientDashboard;




