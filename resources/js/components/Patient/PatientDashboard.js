import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

function PatientDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [specializations, setSpecializations] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('dashboard');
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
    const isDashboardFetchingRef = useRef(false);
    const isSpecializationsFetchingRef = useRef(false);
    const isDoctorsFetchingRef = useRef(false);
    const lastSlotsParamsRef = useRef('');
    const accessForbiddenRef = useRef(false);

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

    const isScheduleAvailable = (schedule) => (
        schedule?.is_available === true
        || schedule?.is_available === 1
        || schedule?.is_available === '1'
    );

    const getLocalDateKey = (date) => {
        if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const getWeekDayFromDateInput = (dateInput) => {
        const [year, month, day] = (dateInput || '').split('-').map(Number);
        if (!year || !month || !day) return null;
        return new Date(year, month - 1, day).getDay();
    };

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
        if (accessForbiddenRef.current) {
            return;
        }

        if (isDashboardFetchingRef.current) {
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

            if (uniqueSortedSlots.length <= 1) {
                setBookingAvailableSlots(uniqueSortedSlots);
                return;
            }

            const firstSlotMinutes = toMinutes(uniqueSortedSlots[0]);
            const sessionSlots = uniqueSortedSlots.filter((slot) => ((toMinutes(slot) - firstSlotMinutes) % 90) === 0);

            setBookingAvailableSlots(sessionSlots);
        } catch (error) {
            console.error('Failed to load booking slots:', error);
            setBookingAvailableSlots([]);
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

    const handleCancelAppointment = async (appointmentId) => {
        if (!confirm('Are you sure you want to cancel this appointment?')) return;
        
        try {
            await api.delete(`/patient/appointments/${appointmentId}`);
            loadDashboardData();
            alert('Appointment cancelled successfully');
        } catch (error) {
            console.error('Failed to cancel appointment:', error);
            alert('Failed to cancel appointment');
        }
    };

    const handleBookAppointment = () => {
        setActiveTab('booking');
    };

    const resetBookingForm = () => {
        setEditingBookingId(null);
        setBookingForm({
            specialization_id: '',
            doctor_id: '',
            appointment_date: '',
            appointment_time: '',
            reason: '',
        });
        setBookingAvailableSlots([]);
        setBookingError('');
        setBookingSuccess('');
        setIsCalendarSlotLocked(false);
    };

    const handleBookingSpecializationChange = async (value) => {
        setBookingForm((prev) => ({ ...prev, specialization_id: value, doctor_id: '', appointment_date: '', appointment_time: '' }));
        setBookingAvailableSlots([]);
        setIsCalendarSlotLocked(false);
        await loadDoctors(value || null);
    };

    const handleBookingFieldChange = (field, value) => {
        if (field === 'doctor_id' || field === 'appointment_date' || field === 'appointment_time') {
            setIsCalendarSlotLocked(false);
        }

        setBookingForm((prev) => {
            if (field === 'doctor_id') {
                return {
                    ...prev,
                    doctor_id: value,
                    appointment_date: '',
                    appointment_time: '',
                };
            }

            if (field === 'appointment_date') {
                return {
                    ...prev,
                    appointment_date: value,
                    appointment_time: '',
                };
            }

            return { ...prev, [field]: value };
        });
    };

    const handleBookingDateSelect = (dateKey) => {
        setBookingError('');
        handleBookingFieldChange('appointment_date', dateKey);
    };

    const handleAvailableSlotClick = (slot) => {
        setBookingError('');
        setIsCalendarSlotLocked(true);

        setBookingForm((prev) => ({
            ...prev,
            doctor_id: `${slot.doctorId}`,
            appointment_date: prev.appointment_date || '',
            appointment_time: slot.time,
        }));
    };

    const handleUnlockSlotSelection = () => {
        setIsCalendarSlotLocked(false);
    };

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
                            .then((response) => ({
                                dateKey,
                                doctor,
                                slots: response.data.data || [],
                            }))
                            .catch(() => ({
                                dateKey,
                                doctor,
                                slots: [],
                            }))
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
        } finally {
            setCalendarAvailabilityLoading(false);
        }
    };

    const handleBookingSubmit = async (e) => {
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
            resetBookingForm();
        } catch (error) {
            const errorMessage = error.response?.data?.message
                || (error.response?.data?.errors
                    ? Object.values(error.response.data.errors).flat().join(', ')
                    : 'Failed to save booking');
            setBookingError(errorMessage);
        } finally {
            setBookingSubmitting(false);
        }
    };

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

    const filteredAppointments = appointments.filter(apt => {
        if (filter === 'all') return true;
        return apt.status === filter;
    });

    const viewDetails = (appointment) => {
        setSelectedAppointment(appointment);
        setShowDetails(true);
    };

    const formatDate = (dateValue) => {
        if (!dateValue) return '-';
        if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dateValue)) {
            return dateValue.slice(0, 10);
        }
        const parsedDate = new Date(dateValue);
        if (Number.isNaN(parsedDate.getTime())) return '-';
        return getLocalDateKey(parsedDate);
    };

    const upcomingAppointments = [...appointments]
        .filter((appointment) => ['pending', 'confirmed', 'rescheduled'].includes((appointment.status || '').toLowerCase()))
        .sort((a, b) => {
            const aDate = new Date(`${formatDate(a.appointment_date)}T${a.appointment_time || '00:00:00'}`);
            const bDate = new Date(`${formatDate(b.appointment_date)}T${b.appointment_time || '00:00:00'}`);
            return aDate - bDate;
        })
        .slice(0, 6);
    const brandInitial = (user?.name || 'P').trim().charAt(0).toUpperCase();
    const topTitle = activeTab === 'booking' ? 'Booking' : 'Patient Dashboard';
    const topSubtitle = activeTab === 'booking'
        ? 'Create, modify, and cancel your bookings'
        : `Welcome, ${user?.name || 'Patient'}!`;
    const todayDateKey = getLocalDateKey(new Date());
    const selectedBookingDoctor = doctors.find((doctor) => String(doctor.id) === String(bookingForm.doctor_id));
    const availableBookingWeekdayNames = (selectedBookingDoctor?.schedules || [])
        .filter((schedule) => isScheduleAvailable(schedule))
        .map((schedule) => schedule.day_of_week);
    const bookingMonthLabel = bookingCalendarMonth.toLocaleDateString(undefined, {
        month: 'long',
        year: 'numeric',
    });

    const availableAppointmentCountByDate = Object.keys(calendarAvailabilityByDate).reduce((acc, key) => {
        acc[key] = (calendarAvailabilityByDate[key] || []).length;
        return acc;
    }, {});

    const bookingFirstDayOfMonth = new Date(bookingCalendarMonth.getFullYear(), bookingCalendarMonth.getMonth(), 1);
    const bookingGridStartDate = new Date(bookingFirstDayOfMonth);
    bookingGridStartDate.setDate(bookingFirstDayOfMonth.getDate() - bookingFirstDayOfMonth.getDay());

    const bookingCalendarDays = Array.from({ length: 42 }, (_, index) => {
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

    const availableAppointmentsOnSelectedBookingDate = (calendarAvailabilityByDate[bookingForm.appointment_date] || []);

    return (
        <div className="patient-dashboard">
            <aside className="patient-dashboard__sidebar">
                <div className="patient-dashboard__brand">
                    <span className="patient-dashboard__brand-avatar" aria-hidden="true">{brandInitial}</span>
                    <span className="patient-dashboard__brand-name">{user?.name || 'Patient'}</span>
                </div>

                <nav className="patient-dashboard__nav">
                    <button
                        type="button"
                        className={`patient-dashboard__nav-item ${activeTab === 'dashboard' ? 'patient-dashboard__nav-item--active' : ''}`}
                        onClick={() => setActiveTab('dashboard')}
                    >
                        <span className="patient-dashboard__nav-icon" />
                        Dashboard
                    </button>
                    <button
                        type="button"
                        className={`patient-dashboard__nav-item ${activeTab === 'booking' ? 'patient-dashboard__nav-item--active' : ''}`}
                        onClick={() => setActiveTab('booking')}
                    >
                        <span className="patient-dashboard__nav-icon" />
                        Booking
                    </button>
                    <button type="button" className="patient-dashboard__nav-item" onClick={() => navigate('/patient/setup')}>
                        <span className="patient-dashboard__nav-icon" />
                        Settings
                    </button>
                </nav>

                <button onClick={logout} className="patient-dashboard__logout-btn">
                    Logout
                </button>
            </aside>

            <main className="patient-dashboard__main">
                <header className="patient-dashboard__topbar">
                    <div>
                        <h1>{topTitle}</h1>
                        <p>{topSubtitle}</p>
                    </div>
                </header>

                {activeTab === 'dashboard' && (
                <>
                <div className="patient-dashboard__stats-grid patient-dashboard__stats-grid--four">
                    <div className="patient-dashboard__kpi-card">
                        <div className="patient-dashboard__kpi-title">TOTAL APPOINTMENTS</div>
                        <div className="patient-dashboard__kpi-value">{stats.total_appointments || 0}</div>
                        <div className="patient-dashboard__kpi-subtitle">All time</div>
                    </div>
                    <div className="patient-dashboard__kpi-card">
                        <div className="patient-dashboard__kpi-title">UPCOMING</div>
                        <div className="patient-dashboard__kpi-value">{stats.upcoming_appointments || 0}</div>
                        <div className="patient-dashboard__kpi-subtitle">Pending & confirmed</div>
                    </div>
                    <div className="patient-dashboard__kpi-card">
                        <div className="patient-dashboard__kpi-title">COMPLETED</div>
                        <div className="patient-dashboard__kpi-value">{stats.completed_appointments || 0}</div>
                        <div className="patient-dashboard__kpi-subtitle">Finished consultations</div>
                    </div>
                    <div className="patient-dashboard__kpi-card">
                        <div className="patient-dashboard__kpi-title">CANCELLED</div>
                        <div className="patient-dashboard__kpi-value">{stats.cancelled_appointments || 0}</div>
                        <div className="patient-dashboard__kpi-subtitle">Cancelled bookings</div>
                    </div>
                </div>

                <div className="patient-dashboard__content-grid">
                    <section className="patient-dashboard__content-card">
                        <div className="patient-dashboard__content-header">
                            <h3>My Appointments</h3>
                            <button onClick={handleBookAppointment} className="patient-dashboard__btn-book">
                                + Book New Appointment
                            </button>
                        </div>

                        <div className="patient-dashboard__filters-row">
                            {['all', 'pending', 'confirmed', 'completed', 'cancelled', 'rescheduled'].map(status => (
                                <button
                                    key={status}
                                    onClick={() => setFilter(status)}
                                    className={`patient-dashboard__filter-btn ${filter === status ? 'patient-dashboard__filter-btn--active' : ''}`}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>

                        <div className="patient-dashboard__table-container">
                            <table className="patient-dashboard__table">
                                <thead>
                                    <tr>
                                        <th>Doctor</th>
                                        <th>Specialization</th>
                                        <th>Date</th>
                                        <th>Time</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td colSpan="6" className="patient-dashboard__empty-row">Loading appointments...</td>
                                        </tr>
                                    ) : filteredAppointments.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="patient-dashboard__empty-row">No appointments found</td>
                                        </tr>
                                    ) : (
                                        filteredAppointments.map((appointment) => (
                                            <tr key={appointment.id} onClick={() => viewDetails(appointment)} className="patient-dashboard__table-row-clickable">
                                                <td>Dr. {appointment.doctor?.user?.name || '-'}</td>
                                                <td>{appointment.doctor?.specialization?.name || '-'}</td>
                                                <td>{formatDate(appointment.appointment_date)}</td>
                                                <td>{formatTime12Hour(appointment.appointment_time)}</td>
                                                <td>
                                                    <span className={`patient-dashboard__status-badge--${appointment.status}`}>
                                                        {appointment.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    {(appointment.status === 'pending' || appointment.status === 'confirmed') ? (
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleCancelAppointment(appointment.id);
                                                            }}
                                                            className="patient-dashboard__btn-cancel"
                                                        >
                                                            Cancel
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                viewDetails(appointment);
                                                            }}
                                                            className="patient-dashboard__btn-view"
                                                        >
                                                            View
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section className="patient-dashboard__upcoming-card">
                        <h3>Upcoming</h3>
                        {upcomingAppointments.length === 0 ? (
                            <p className="patient-dashboard__empty-note">No upcoming appointments.</p>
                        ) : (
                            <ul className="patient-dashboard__upcoming-list">
                                {upcomingAppointments.map((appointment) => (
                                    <li key={`upcoming-${appointment.id}`} className="patient-dashboard__upcoming-item" onClick={() => viewDetails(appointment)}>
                                        <div>
                                            <div className="patient-dashboard__upcoming-time">{formatDate(appointment.appointment_date)} {formatTime12Hour(appointment.appointment_time)}</div>
                                            <div className="patient-dashboard__upcoming-doctor">Dr. {appointment.doctor?.user?.name || '-'}</div>
                                        </div>
                                        <span className={`patient-dashboard__status-badge--${appointment.status}`}>
                                            {appointment.status}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
                </>
                )}

                {activeTab === 'booking' && (
                <div className="patient-dashboard__booking-grid">
                    <section className="patient-dashboard__content-card">
                        <div className="patient-dashboard__content-header">
                            <h3>{editingBookingId ? 'Modify Booking' : 'New Booking'}</h3>
                            {editingBookingId && (
                                <button type="button" className="patient-dashboard__btn-view" onClick={resetBookingForm}>
                                    Cancel Edit
                                </button>
                            )}
                        </div>

                        {bookingError && <p className="patient-dashboard__form-error">{bookingError}</p>}
                        {bookingSuccess && <p className="patient-dashboard__form-success">{bookingSuccess}</p>}

                        <form className="patient-dashboard__booking-form" onSubmit={handleBookingSubmit}>
                            <label>Specialization</label>
                            <select
                                value={bookingForm.specialization_id}
                                onChange={(e) => handleBookingSpecializationChange(e.target.value)}
                                disabled={!!editingBookingId}
                                required
                            >
                                <option value="">Select Specialization</option>
                                {specializations.map((specialization) => (
                                    <option key={specialization.id} value={specialization.id}>{specialization.name}</option>
                                ))}
                            </select>

                            <label>Doctor</label>
                            <select
                                value={bookingForm.doctor_id}
                                onChange={(e) => handleBookingFieldChange('doctor_id', e.target.value)}
                                disabled={!bookingForm.specialization_id || !!editingBookingId}
                                required
                            >
                                <option value="">Select Doctor</option>
                                {doctors.map((doctor) => (
                                    <option key={doctor.id} value={doctor.id}>
                                        Dr. {doctor.user?.name} - {doctor.specialization?.name}
                                    </option>
                                ))}
                            </select>
                            {!!bookingForm.doctor_id && availableBookingWeekdayNames.length > 0 && (
                                <p className="patient-dashboard__form-hint">Available weekdays: {availableBookingWeekdayNames.join(', ')}</p>
                            )}
                            {!!bookingForm.doctor_id && availableBookingWeekdayNames.length === 0 && (
                                <p className="patient-dashboard__form-hint">This doctor has no active weekly schedule configured.</p>
                            )}
                            <p className="patient-dashboard__form-hint">Select the appointment date from the calendar panel.</p>
                            <p className="patient-dashboard__form-hint">Submitting this form creates a pending appointment request for doctor approval.</p>
                            <p className="patient-dashboard__form-hint">Specialization selection also filters available appointments shown in the calendar.</p>

                            <label>Selected Date</label>
                            <input
                                type="text"
                                value={bookingForm.appointment_date || 'Choose a date from calendar'}
                                disabled
                                readOnly
                            />

                            <label>Time</label>
                            <select
                                value={bookingForm.appointment_time}
                                onChange={(e) => handleBookingFieldChange('appointment_time', e.target.value)}
                                disabled={!bookingForm.doctor_id || !bookingForm.appointment_date || bookingSlotsLoading || bookingAvailableSlots.length === 0 || isCalendarSlotLocked}
                                required
                            >
                                <option value="">{bookingSlotsLoading ? 'Loading available slots...' : 'Select 1 Hour 30 Minutes Time Slot'}</option>
                                {bookingAvailableSlots.map((slot) => (
                                    <option key={slot} value={slot}>{formatTime12Hour(slot)}</option>
                                ))}
                            </select>
                            {isCalendarSlotLocked && !!bookingForm.appointment_time && (
                                <p className="patient-dashboard__form-hint">
                                    Selected from calendar: {formatTime12Hour(bookingForm.appointment_time)}{' '}
                                    <button
                                        type="button"
                                        className="patient-dashboard__btn-view"
                                        onClick={handleUnlockSlotSelection}
                                    >
                                        Change slot
                                    </button>
                                </p>
                            )}
                            {!!bookingForm.doctor_id && !!bookingForm.appointment_date && !bookingSlotsLoading && bookingAvailableSlots.length === 0 && (
                                <p className="patient-dashboard__form-hint">No available slots for selected date.</p>
                            )}

                            <label>Reason</label>
                            <textarea
                                rows="3"
                                value={bookingForm.reason}
                                onChange={(e) => handleBookingFieldChange('reason', e.target.value)}
                                required
                            />

                            <button type="submit" className="patient-dashboard__btn-book" disabled={bookingSubmitting || !bookingForm.appointment_date || !bookingForm.appointment_time}>
                                {bookingSubmitting ? 'Saving...' : (editingBookingId ? 'Update Request' : 'Request Appointment')}
                            </button>
                        </form>
                    </section>

                    <section className="patient-dashboard__upcoming-card">
                        <div className="patient-dashboard__calendar-header">
                            <h3>{bookingMonthLabel}</h3>
                            <div className="patient-dashboard__calendar-nav">
                                <button
                                    type="button"
                                    className="patient-dashboard__calendar-nav-btn"
                                    onClick={() => setBookingCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))}
                                >
                                    ‹
                                </button>
                                <button
                                    type="button"
                                    className="patient-dashboard__calendar-nav-btn"
                                    onClick={() => {
                                        const now = new Date();
                                        setBookingCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                                        handleBookingDateSelect(todayDateKey);
                                    }}
                                >
                                    Today
                                </button>
                                <button
                                    type="button"
                                    className="patient-dashboard__calendar-nav-btn"
                                    onClick={() => setBookingCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))}
                                >
                                    ›
                                </button>
                            </div>
                        </div>

                        <div className="patient-dashboard__calendar-weekdays">
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                                <div key={day} className="patient-dashboard__calendar-weekday">{day}</div>
                            ))}
                        </div>

                        <div className="patient-dashboard__calendar-grid">
                            {bookingCalendarDays.map((day) => {
                                const count = availableAppointmentCountByDate[day.key] || 0;
                                const isSelected = bookingForm.appointment_date === day.key;
                                const isDisabled = day.isPast;
                                return (
                                    <button
                                        type="button"
                                        key={day.key}
                                        disabled={isDisabled}
                                        onClick={() => handleBookingDateSelect(day.key)}
                                        className={`patient-dashboard__calendar-day ${!day.inCurrentMonth ? 'patient-dashboard__calendar-day--outside' : ''} ${isSelected ? 'patient-dashboard__calendar-day--selected' : ''} ${isDisabled ? 'patient-dashboard__calendar-day--disabled' : ''}`}
                                    >
                                        <span className="patient-dashboard__calendar-day-number">{day.date.getDate()}</span>
                                        {count > 0 && <span className="patient-dashboard__calendar-day-count">{count}</span>}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="patient-dashboard__calendar-selected-list">
                            <h4>{bookingForm.appointment_date ? `Available Appointments on ${bookingForm.appointment_date}` : 'Select a date'}</h4>
                            {calendarAvailabilityLoading && (
                                <p className="patient-dashboard__empty-note">Loading available appointments...</p>
                            )}
                            {!bookingForm.appointment_date ? (
                                <p className="patient-dashboard__empty-note">Choose a calendar day to view available appointments.</p>
                            ) : availableAppointmentsOnSelectedBookingDate.length === 0 ? (
                                <p className="patient-dashboard__empty-note">No available appointments on this date.</p>
                            ) : (
                                <ul className="patient-dashboard__upcoming-list">
                                    {availableAppointmentsOnSelectedBookingDate.map((appointment, index) => (
                                        <li key={`available-${appointment.doctorId}-${appointment.time}-${index}`}>
                                            <button
                                                type="button"
                                                className="patient-dashboard__upcoming-item"
                                                onClick={() => handleAvailableSlotClick(appointment)}
                                            >
                                            <div>
                                                <div className="patient-dashboard__upcoming-time">{formatTime12Hour(appointment.time)}</div>
                                                <div className="patient-dashboard__upcoming-doctor">Dr. {appointment.doctorName} • {appointment.specializationName}</div>
                                            </div>
                                                <span className="patient-dashboard__status-badge--confirmed">
                                                    {bookingForm.appointment_date
                                                    && bookingForm.doctor_id === `${appointment.doctorId}`
                                                    && bookingForm.appointment_time === appointment.time
                                                        ? 'Selected'
                                                        : 'Available'}
                                                </span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </section>

                    <section className="patient-dashboard__content-card patient-dashboard__booking-list-card">
                        <div className="patient-dashboard__content-header">
                            <h3>Manage Bookings</h3>
                        </div>
                        <div className="patient-dashboard__table-container">
                            <table className="patient-dashboard__table">
                                <thead>
                                    <tr>
                                        <th>Doctor</th>
                                        <th>Date</th>
                                        <th>Time</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {appointments.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" className="patient-dashboard__empty-row">No bookings found</td>
                                        </tr>
                                    ) : (
                                        appointments.map((appointment) => (
                                            <tr key={`manage-${appointment.id}`}>
                                                <td>Dr. {appointment.doctor?.user?.name || '-'}</td>
                                                <td>{formatDate(appointment.appointment_date)}</td>
                                                <td>{formatTime12Hour(appointment.appointment_time)}</td>
                                                <td>
                                                    <span className={`patient-dashboard__status-badge--${appointment.status}`}>
                                                        {appointment.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="patient-dashboard__booking-actions">
                                                        {(appointment.status === 'pending' || appointment.status === 'confirmed' || appointment.status === 'rescheduled') && (
                                                            <button
                                                                type="button"
                                                                className="patient-dashboard__btn-view"
                                                                onClick={() => handleEditBooking(appointment)}
                                                            >
                                                                Modify
                                                            </button>
                                                        )}
                                                        {(appointment.status === 'pending' || appointment.status === 'confirmed' || appointment.status === 'rescheduled') && (
                                                            <button
                                                                type="button"
                                                                className="patient-dashboard__btn-cancel"
                                                                onClick={() => handleCancelAppointment(appointment.id)}
                                                            >
                                                                Delete
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
                )}
            </main>

            {/* Appointment Details Modal */}
            {showDetails && selectedAppointment && (
                <div className="modal__overlay" onClick={() => setShowDetails(false)}>
                    <div className="modal__content" onClick={(e) => e.stopPropagation()}>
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
                        <button onClick={() => setShowDetails(false)} className="modal__btn-close">
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PatientDashboard;
