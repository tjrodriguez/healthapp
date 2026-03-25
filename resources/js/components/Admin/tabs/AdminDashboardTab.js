import React, { useMemo, useState } from 'react';

function AdminDashboardTab({
    formatCompact,
    stats,
    archivedAppointmentsCount,
    dashboardRows,
    formatDate,
    getStatusClass,
    handleArchiveAppointment,
    handleTabChange,
    monthLabel,
    setCalendarMonth,
    setSelectedCalendarDate,
    weekdayLabels,
    calendarDays,
    selectedCalendarDate,
    todayKey,
    appointmentCountByDate,
    calendarLoading,
    selectedDateAppointments,
    upcomingAppointments,
}) {
    const [showSchedulingPanel, setShowSchedulingPanel] = useState(false);

    const essentialRows = useMemo(() => {
        const priorityRows = dashboardRows.filter((appointment) =>
            ['pending', 'confirmed', 'rescheduled'].includes((appointment.status || '').toLowerCase())
        );

        if (priorityRows.length > 0) {
            return priorityRows.slice(0, 3);
        }

        return dashboardRows.slice(0, 3);
    }, [dashboardRows]);

    return (
        <div className="admin-dashboard-tab">
            <div className="admin-dashboard__stats-grid admin-dashboard__stats-grid--four">
                <div className="admin-dashboard__kpi-card">
                    <div className="admin-dashboard__kpi-title">TOTAL USERS</div>
                    <div className="admin-dashboard__kpi-value">{formatCompact(stats.total_users)}</div>
                    <div className="admin-dashboard__kpi-subtitle">Total Users</div>
                    <div className="admin-dashboard__kpi-footer"><span className="admin-dashboard__kpi-trend">+12% last week</span></div>
                </div>

                <div className="admin-dashboard__kpi-card">
                    <div className="admin-dashboard__kpi-title">PENDING APPOINTMENTS</div>
                    <div className="admin-dashboard__kpi-value">{stats.pending_appointments || 0}</div>
                    <div className="admin-dashboard__kpi-subtitle">Pending</div>
                    <div className="admin-dashboard__kpi-footer"><span className="admin-dashboard__kpi-trend admin-dashboard__kpi-trend--orange">+55% last week</span></div>
                </div>

                <div className="admin-dashboard__kpi-card">
                    <div className="admin-dashboard__kpi-title">COMPLETED APPOINTMENTS</div>
                    <div className="admin-dashboard__kpi-value">{stats.completed_appointments || 0}</div>
                    <div className="admin-dashboard__kpi-subtitle">Completed</div>
                    <div className="admin-dashboard__kpi-footer"><span className="admin-dashboard__kpi-trend admin-dashboard__kpi-trend--green">+15% last week</span></div>
                </div>

                <div className="admin-dashboard__kpi-card">
                    <div className="admin-dashboard__kpi-title">ARCHIVED APPOINTMENTS</div>
                    <div className="admin-dashboard__kpi-value">{archivedAppointmentsCount}</div>
                    <div className="admin-dashboard__kpi-subtitle">Admin archive records</div>
                    <div className="admin-dashboard__kpi-footer"><span className="admin-dashboard__kpi-trend">Managed archive</span></div>
                </div>
            </div>

            <section className="admin-dashboard__content-card admin-dashboard-tab__quick-actions-card">
                <div className="admin-dashboard__panel-title">ADMIN ACTIONS</div>
                <div className="admin-dashboard-tab__quick-actions">
                    <button type="button" className="admin-dashboard-tab__quick-action-btn" onClick={() => handleTabChange('appointments')}>
                        Manage Appointments
                    </button>
                    <button type="button" className="admin-dashboard-tab__quick-action-btn" onClick={() => handleTabChange('users')}>
                        Manage Users
                    </button>
                    <button type="button" className="admin-dashboard-tab__quick-action-btn" onClick={() => handleTabChange('reports')}>
                        Open Reports
                    </button>
                    <button
                        type="button"
                        className="admin-dashboard-tab__quick-action-btn admin-dashboard-tab__quick-action-btn--secondary"
                        onClick={() => setShowSchedulingPanel((previous) => !previous)}
                    >
                        {showSchedulingPanel ? 'Hide Scheduling Panel' : 'Show Scheduling Panel'}
                    </button>
                </div>
            </section>

            <div className="admin-dashboard__content-grid admin-dashboard-tab__content-grid">
                <section className="admin-dashboard__content-card">
                    <div className="admin-dashboard__panel-title">PRIORITY APPOINTMENTS</div>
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
                                {essentialRows.length === 0 ? (
                                    <tr><td colSpan="6" className="admin-dashboard__empty-row">No priority appointments</td></tr>
                                ) : (
                                    essentialRows.map((apt) => (
                                        <tr key={apt.id}>
                                            <td>{apt.patient?.user?.name || '-'}</td>
                                            <td>Dr. {apt.doctor?.user?.name || '-'}</td>
                                            <td>{formatDate(apt.appointment_date)}</td>
                                            <td>{apt.time || '-'}</td>
                                            <td><span className={getStatusClass(apt.status)}>{apt.status || 'pending'}</span></td>
                                            <td>
                                                <button type="button" className="admin-dashboard__action-btn admin-dashboard__action-btn--archive" onClick={() => handleArchiveAppointment(apt.id)}>Archive</button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                {showSchedulingPanel && (
                    <section className="admin-dashboard__calendar-card">
                        <div className="admin-dashboard__calendar-header">
                            <h3>{monthLabel}</h3>
                            <div className="admin-dashboard__calendar-nav">
                                <button type="button" className="admin-dashboard__calendar-nav-btn" onClick={() => setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))}>‹</button>
                                <button type="button" className="admin-dashboard__calendar-nav-btn" onClick={() => {
                                    const now = new Date();
                                    setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                                    setSelectedCalendarDate(now.toISOString().slice(0, 10));
                                }}>Today</button>
                                <button type="button" className="admin-dashboard__calendar-nav-btn" onClick={() => setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))}>›</button>
                            </div>
                        </div>

                        <div className="admin-dashboard__calendar-weekdays">
                            {weekdayLabels.map((day) => (<div key={day} className="admin-dashboard__calendar-weekday">{day}</div>))}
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
                                                <div className="admin-dashboard__calendar-item-users">{appointment.patient?.user?.name || '-'} with Dr. {appointment.doctor?.user?.name || '-'}</div>
                                            </div>
                                            <span className={getStatusClass(appointment.status)}>{appointment.status || 'pending'}</span>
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
                                                <div className="admin-dashboard__calendar-item-time">{formatDate(appointment.appointment_date)} {appointment.appointment_time || ''}</div>
                                                <div className="admin-dashboard__calendar-item-users">{appointment.patient?.user?.name || '-'} with Dr. {appointment.doctor?.user?.name || '-'}</div>
                                            </div>
                                            <span className={getStatusClass(appointment.status)}>{appointment.status || 'pending'}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}

export default AdminDashboardTab;
