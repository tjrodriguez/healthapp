import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const DOCTOR_SYNC_EVENT = 'doctor-appointments-updated';

function DoctorDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('all');
    const [calendarMonth, setCalendarMonth] = useState(new Date());
    const isFetchingRef = useRef(false);

    const getLocalDateKey = (date) => {
        if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const [selectedDate, setSelectedDate] = useState(() => getLocalDateKey(new Date()));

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

    const filteredAppointments = appointments.filter((appointment) => {
        if (statusFilter === 'all') return true;
        return (appointment.status || '').toLowerCase() === statusFilter;
    });

    const totalAppointments = appointments.length;
    const pendingAppointments = appointments.filter((appointment) => appointment.status === 'pending').length;
    const confirmedAppointments = appointments.filter((appointment) => appointment.status === 'confirmed').length;
    const completedAppointments = appointments.filter((appointment) => appointment.status === 'completed').length;

    const upcomingAppointments = [...appointments]
        .filter((appointment) => ['pending', 'confirmed', 'rescheduled'].includes((appointment.status || '').toLowerCase()))
        .sort((a, b) => {
            const aDate = new Date(`${formatDate(a.appointment_date)}T${a.appointment_time || '00:00:00'}`);
            const bDate = new Date(`${formatDate(b.appointment_date)}T${b.appointment_time || '00:00:00'}`);
            return aDate - bDate;
        })
        .slice(0, 6);

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const occupiedAppointments = useMemo(
        () => appointments.filter((appointment) => ['pending', 'confirmed', 'rescheduled'].includes((appointment.status || '').toLowerCase())),
        [appointments]
    );

    const occupiedByDate = useMemo(
        () => occupiedAppointments.reduce((accumulator, appointment) => {
            const dateKey = formatDate(appointment.appointment_date);
            if (!dateKey || dateKey === '-') {
                return accumulator;
            }

            if (!accumulator[dateKey]) {
                accumulator[dateKey] = [];
            }

            accumulator[dateKey].push(appointment);
            return accumulator;
        }, {}),
        [occupiedAppointments]
    );

    const selectedDateOccupiedSlots = useMemo(
        () => [...(occupiedByDate[selectedDate] || [])]
            .sort((a, b) => (a.appointment_time || '').localeCompare(b.appointment_time || '')),
        [occupiedByDate, selectedDate]
    );

    const getCalendarDays = (monthDate) => {
        const year = monthDate.getFullYear();
        const month = monthDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1);
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const cells = [];

        for (let index = 0; index < firstDayOfMonth.getDay(); index += 1) {
            cells.push(null);
        }

        for (let day = 1; day <= daysInMonth; day += 1) {
            cells.push(new Date(year, month, day));
        }

        return cells;
    };

    const calendarDays = getCalendarDays(calendarMonth);

    const goToPreviousMonth = () => {
        setCalendarMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1));
    };

    const goToNextMonth = () => {
        setCalendarMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1));
    };

    const brandInitial = (user?.name || 'D').trim().charAt(0).toUpperCase();

    return (
        <div className="doctor-dashboard">
            <aside className="doctor-dashboard__sidebar">
                <div className="doctor-dashboard__brand">
                    <span className="doctor-dashboard__brand-avatar" aria-hidden="true">{brandInitial}</span>
                    <span className="doctor-dashboard__brand-name">Dr. {user?.name || 'Doctor'}</span>
                </div>

                <nav className="doctor-dashboard__nav">
                    <button type="button" className="doctor-dashboard__nav-item doctor-dashboard__nav-item--active">
                        <span className="doctor-dashboard__nav-icon" />
                        Dashboard
                    </button>
                    <button type="button" className="doctor-dashboard__nav-item" onClick={() => navigate('/doctor/schedule')}>
                        <span className="doctor-dashboard__nav-icon" />
                        Weekly Schedule
                    </button>
                    <button type="button" className="doctor-dashboard__nav-item" onClick={() => navigate('/doctor/archive')}>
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
                        <h1>Doctor Dashboard</h1>
                        <p>Welcome, Dr. {user?.name || 'Doctor'}!</p>
                    </div>
                </header>

                <div className="doctor-dashboard__stats-grid doctor-dashboard__stats-grid--four">
                    <div className="doctor-dashboard__kpi-card">
                        <div className="doctor-dashboard__kpi-title">TOTAL APPOINTMENTS</div>
                        <div className="doctor-dashboard__kpi-value">{totalAppointments}</div>
                        <div className="doctor-dashboard__kpi-subtitle">All records</div>
                    </div>
                    <div className="doctor-dashboard__kpi-card">
                        <div className="doctor-dashboard__kpi-title">PENDING</div>
                        <div className="doctor-dashboard__kpi-value">{pendingAppointments}</div>
                        <div className="doctor-dashboard__kpi-subtitle">Awaiting response</div>
                    </div>
                    <div className="doctor-dashboard__kpi-card">
                        <div className="doctor-dashboard__kpi-title">CONFIRMED</div>
                        <div className="doctor-dashboard__kpi-value">{confirmedAppointments}</div>
                        <div className="doctor-dashboard__kpi-subtitle">Scheduled visits</div>
                    </div>
                    <div className="doctor-dashboard__kpi-card">
                        <div className="doctor-dashboard__kpi-title">COMPLETED</div>
                        <div className="doctor-dashboard__kpi-value">{completedAppointments}</div>
                        <div className="doctor-dashboard__kpi-subtitle">Done consultations</div>
                    </div>
                </div>

                <div className="doctor-dashboard__content-grid">
                    <section className="doctor-dashboard__content-card">
                        <div className="doctor-dashboard__content-header">
                            <h3>Appointments</h3>
                            <div className="doctor-dashboard__appointment-actions">
                                <button onClick={() => navigate('/doctor/archive')} className="doctor-dashboard__btn-archive-page">
                                    Open Archive
                                </button>
                                <button onClick={() => navigate('/doctor/schedule')} className="doctor-dashboard__btn-schedule">
                                    Manage Weekly Schedule
                                </button>
                            </div>
                        </div>

                        <div className="doctor-dashboard__profile-meta">
                            <span>Specialization: {user?.doctor?.specialization?.name || '-'}</span>
                            <span>License: {user?.doctor?.license_number || '-'}</span>
                        </div>

                        <div className="doctor-dashboard__filters-row">
                            {['all', 'pending', 'confirmed', 'completed', 'cancelled', 'rescheduled'].map((status) => (
                                <button
                                    key={status}
                                    type="button"
                                    onClick={() => setStatusFilter(status)}
                                    className={`doctor-dashboard__filter-btn ${statusFilter === status ? 'doctor-dashboard__filter-btn--active' : ''}`}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>

                        <div className="doctor-dashboard__table-container">
                            <table className="doctor-dashboard__table">
                                <thead>
                                    <tr>
                                        <th>Patient</th>
                                        <th>Date</th>
                                        <th>Time</th>
                                        <th>Status</th>
                                        <th>Reason</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td colSpan="6" className="doctor-dashboard__empty-row">Loading appointments...</td>
                                        </tr>
                                    ) : filteredAppointments.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="doctor-dashboard__empty-row">No appointments scheduled.</td>
                                        </tr>
                                    ) : (
                                        filteredAppointments.map((appointment) => (
                                            <tr key={appointment.id}>
                                                <td>{appointment.patient?.user?.name || '-'}</td>
                                                <td>{formatDate(appointment.appointment_date)}</td>
                                                <td>{formatTime12Hour(appointment.appointment_time)}</td>
                                                <td>
                                                    <span className={`doctor-dashboard__status-badge--${appointment.status}`}>
                                                        {appointment.status}
                                                    </span>
                                                </td>
                                                <td>{appointment.reason || '-'}</td>
                                                <td>
                                                    <div className="doctor-dashboard__appointment-actions">
                                                        {appointment.status === 'pending' && (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleUpdateStatus(appointment.id, 'confirmed')}
                                                                    className="doctor-dashboard__btn-confirm"
                                                                >
                                                                    Confirm
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleRescheduleAppointment(appointment)}
                                                                    className="doctor-dashboard__btn-reschedule"
                                                                >
                                                                    Reschedule
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleUpdateStatus(appointment.id, 'cancelled')}
                                                                    className="doctor-dashboard__btn-cancel"
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </>
                                                        )}

                                                        {appointment.status === 'confirmed' && (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleRescheduleAppointment(appointment)}
                                                                    className="doctor-dashboard__btn-reschedule"
                                                                >
                                                                    Reschedule
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleUpdateStatus(appointment.id, 'completed')}
                                                                    className="doctor-dashboard__btn-confirm"
                                                                >
                                                                    Complete
                                                                </button>
                                                            </>
                                                        )}

                                                        {appointment.status !== 'pending' && appointment.status !== 'confirmed' && (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleArchiveAppointment(appointment.id)}
                                                                    className="doctor-dashboard__btn-archive"
                                                                >
                                                                    Archive
                                                                </button>
                                                                <span className="doctor-dashboard__action-note">No actions</span>
                                                            </>
                                                        )}

                                                        {(appointment.status === 'pending' || appointment.status === 'confirmed') && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleArchiveAppointment(appointment.id)}
                                                                className="doctor-dashboard__btn-archive"
                                                            >
                                                                Archive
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

                    <section className="doctor-dashboard__upcoming-card">
                        <h3>Upcoming</h3>
                        {upcomingAppointments.length === 0 ? (
                            <p className="doctor-dashboard__empty-note">No upcoming appointments.</p>
                        ) : (
                            <ul className="doctor-dashboard__upcoming-list">
                                {upcomingAppointments.map((appointment) => (
                                    <li key={`upcoming-${appointment.id}`} className="doctor-dashboard__upcoming-item">
                                        <div>
                                            <div className="doctor-dashboard__upcoming-time">
                                                {formatDate(appointment.appointment_date)} {formatTime12Hour(appointment.appointment_time)}
                                            </div>
                                            <div className="doctor-dashboard__upcoming-patient">
                                                {appointment.patient?.user?.name || '-'}
                                            </div>
                                        </div>
                                        <span className={`doctor-dashboard__status-badge--${appointment.status}`}>
                                            {appointment.status}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <div className="doctor-dashboard__calendar-sync">
                            <div className="doctor-dashboard__calendar-header">
                                <h4>Occupied Slots Calendar</h4>
                                <button type="button" onClick={() => loadAppointments(false)} className="doctor-dashboard__calendar-refresh">
                                    Refresh
                                </button>
                            </div>

                            <div className="doctor-dashboard__calendar-nav">
                                <button type="button" onClick={goToPreviousMonth} aria-label="Previous month">←</button>
                                <span>{monthNames[calendarMonth.getMonth()]} {calendarMonth.getFullYear()}</span>
                                <button type="button" onClick={goToNextMonth} aria-label="Next month">→</button>
                            </div>

                            <div className="doctor-dashboard__calendar-grid doctor-dashboard__calendar-grid--header">
                                {weekDays.map((day) => (
                                    <span key={day}>{day}</span>
                                ))}
                            </div>

                            <div className="doctor-dashboard__calendar-grid">
                                {calendarDays.map((dayDate, index) => {
                                    if (!dayDate) {
                                        return <div key={`empty-${index}`} className="doctor-dashboard__calendar-day doctor-dashboard__calendar-day--empty" />;
                                    }

                                    const dateKey = getLocalDateKey(dayDate);
                                    const occupiedCount = (occupiedByDate[dateKey] || []).length;
                                    const isSelected = selectedDate === dateKey;

                                    return (
                                        <button
                                            key={dateKey}
                                            type="button"
                                            onClick={() => setSelectedDate(dateKey)}
                                            className={`doctor-dashboard__calendar-day ${isSelected ? 'doctor-dashboard__calendar-day--selected' : ''}`}
                                        >
                                            <span className="doctor-dashboard__calendar-date">{dayDate.getDate()}</span>
                                            {occupiedCount > 0 && (
                                                <span className="doctor-dashboard__calendar-badge">{occupiedCount}</span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="doctor-dashboard__occupied-slots">
                                <div className="doctor-dashboard__occupied-title">{selectedDate} · Occupied Time Slots</div>
                                {selectedDateOccupiedSlots.length === 0 ? (
                                    <p className="doctor-dashboard__empty-note">No occupied slots for selected date.</p>
                                ) : (
                                    <ul className="doctor-dashboard__occupied-list">
                                        {selectedDateOccupiedSlots.map((appointment) => (
                                            <li key={`occupied-${appointment.id}`}>
                                                <span>{formatTime12Hour(appointment.appointment_time)}</span>
                                                <span>{appointment.patient?.user?.name || '-'}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
}

export default DoctorDashboard;
