import React, { useMemo, useState } from 'react';
import { Badge, Button, LoadingSpinner } from '../../Common';

function DoctorOverviewTab({
    appointments,
    loading,
    loadAppointments,
    handleUpdateStatus,
    handleRescheduleAppointment,
    handleArchiveAppointment,
    formatDate,
    formatTime12Hour,
    getLocalDateKey,
    navigate,
    onOpenArchive,
    user,
}) {
    const [statusFilter, setStatusFilter] = useState('all');
    const [calendarMonth, setCalendarMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(() => getLocalDateKey(new Date()));

    const filteredAppointments = useMemo(() => appointments.filter((appointment) => {
        if (statusFilter === 'all') return true;
        return (appointment.status || '').toLowerCase() === statusFilter;
    }), [appointments, statusFilter]);

    const totalAppointments = appointments.length;
    const pendingAppointments = appointments.filter((appointment) => appointment.status === 'pending').length;
    const confirmedAppointments = appointments.filter((appointment) => appointment.status === 'confirmed').length;
    const completedAppointments = appointments.filter((appointment) => appointment.status === 'completed').length;

    const upcomingAppointments = useMemo(() => [...appointments]
        .filter((appointment) => ['pending', 'confirmed', 'rescheduled'].includes((appointment.status || '').toLowerCase()))
        .sort((a, b) => {
            const aDate = new Date(`${formatDate(a.appointment_date)}T${a.appointment_time || '00:00:00'}`);
            const bDate = new Date(`${formatDate(b.appointment_date)}T${b.appointment_time || '00:00:00'}`);
            return aDate - bDate;
        })
        .slice(0, 6), [appointments, formatDate]);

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
        [occupiedAppointments, formatDate]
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

    return (
        <div className="doctor-overview-tab">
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
                            <button onClick={onOpenArchive} className="doctor-dashboard__btn-archive-page">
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
                                        <td colSpan="6" style={{ padding: '40px', textAlign: 'center' }}>
                                            <LoadingSpinner size="lg" message="Loading appointments..." />
                                        </td>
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
                                                <Badge variant={appointment.status === 'completed' ? 'success' : appointment.status === 'cancelled' ? 'danger' : appointment.status === 'confirmed' ? 'info' : 'warning'}>
                                                    {appointment.status}
                                                </Badge>
                                            </td>
                                            <td>{appointment.reason || '-'}</td>
                                            <td>
                                                <div className="doctor-dashboard__appointment-actions">
                                                    {appointment.status === 'pending' && (
                                                        <>
                                                            <Button
                                                                type="button"
                                                                variant="success"
                                                                size="sm"
                                                                onClick={() => handleUpdateStatus(appointment.id, 'confirmed')}
                                                            >
                                                                Confirm
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                variant="secondary"
                                                                size="sm"
                                                                onClick={() => handleRescheduleAppointment(appointment)}
                                                            >
                                                                Reschedule
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                variant="danger"
                                                                size="sm"
                                                                onClick={() => handleUpdateStatus(appointment.id, 'cancelled')}
                                                            >
                                                                Cancel
                                                            </Button>
                                                        </>
                                                    )}

                                                    {appointment.status === 'confirmed' && (
                                                        <>
                                                            <Button
                                                                type="button"
                                                                variant="secondary"
                                                                size="sm"
                                                                onClick={() => handleRescheduleAppointment(appointment)}
                                                            >
                                                                Reschedule
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                variant="success"
                                                                size="sm"
                                                                onClick={() => handleUpdateStatus(appointment.id, 'completed')}
                                                            >
                                                                Complete
                                                            </Button>
                                                        </>
                                                    )}

                                                    {appointment.status !== 'pending' && appointment.status !== 'confirmed' && (
                                                        <>
                                                            <Button
                                                                type="button"
                                                                variant="secondary"
                                                                size="sm"
                                                                onClick={() => handleArchiveAppointment(appointment.id)}
                                                            >
                                                                Archive
                                                            </Button>
                                                            <span className="doctor-dashboard__action-note">No actions</span>
                                                        </>
                                                    )}

                                                    {(appointment.status === 'pending' || appointment.status === 'confirmed') && (
                                                        <Button
                                                            type="button"
                                                            variant="secondary"
                                                            size="sm"
                                                            onClick={() => handleArchiveAppointment(appointment.id)}
                                                        >
                                                            Archive
                                                        </Button>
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
                                    <Badge variant={appointment.status === 'completed' ? 'success' : appointment.status === 'cancelled' ? 'danger' : appointment.status === 'confirmed' ? 'info' : 'warning'}>
                                        {appointment.status}
                                    </Badge>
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
        </div>
    );
}

export default DoctorOverviewTab;
