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
                <div className="admin-dashboard__kpi-card" style={{ borderTop: '4px solid #2A7FFF', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <div>
                            <div className="admin-dashboard__kpi-title" style={{ fontSize: '10px', fontWeight: 'bold', color: '#888' }}>TOTAL USERS</div>
                            <div className="admin-dashboard__kpi-value" style={{ fontSize: '24px', fontWeight: 'bold' }}>{formatCompact(stats.total_users)}</div>
                        </div>
                        <div style={{ background: '#2A7FFF', color: '#fff', borderRadius: '10px', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                        </div>
                    </div>
                    <div className="admin-dashboard__kpi-subtitle" style={{ fontSize: '12px', color: '#555' }}>Total Users</div>
                    <div className="admin-dashboard__kpi-footer" style={{ marginTop: '4px' }}><span className="admin-dashboard__kpi-trend" style={{color: '#28C76F', fontSize: '12px', fontWeight: 'bold'}}>↗ +12% last week</span></div>
                </div>

                <div className="admin-dashboard__kpi-card" style={{ borderTop: '4px solid #FF9F43', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <div>
                            <div className="admin-dashboard__kpi-title" style={{ fontSize: '10px', fontWeight: 'bold', color: '#888' }}>PENDING APPOINTMENTS</div>
                            <div className="admin-dashboard__kpi-value" style={{ fontSize: '24px', fontWeight: 'bold' }}>{stats.pending_appointments || 0}</div>
                        </div>
                        <div style={{ background: '#FF9F43', color: '#fff', borderRadius: '10px', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                        </div>
                    </div>
                    <div className="admin-dashboard__kpi-subtitle" style={{ fontSize: '12px', color: '#555' }}>Pending</div>
                    <div className="admin-dashboard__kpi-footer" style={{ marginTop: '4px' }}><span className="admin-dashboard__kpi-trend admin-dashboard__kpi-trend--orange" style={{color: '#28C76F', fontSize: '12px', fontWeight: 'bold'}}>↗ +55% last week</span></div>
                </div>

                <div className="admin-dashboard__kpi-card" style={{ borderTop: '4px solid #28C76F', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <div>
                            <div className="admin-dashboard__kpi-title" style={{ fontSize: '10px', fontWeight: 'bold', color: '#888' }}>COMPLETED APPOINTMENTS</div>
                            <div className="admin-dashboard__kpi-value" style={{ fontSize: '24px', fontWeight: 'bold' }}>{stats.completed_appointments || 0}</div>
                        </div>
                        <div style={{ background: '#28C76F', color: '#fff', borderRadius: '10px', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        </div>
                    </div>
                    <div className="admin-dashboard__kpi-subtitle" style={{ fontSize: '12px', color: '#555' }}>Completed</div>
                    <div className="admin-dashboard__kpi-footer" style={{ marginTop: '4px' }}><span className="admin-dashboard__kpi-trend admin-dashboard__kpi-trend--green" style={{color: '#28C76F', fontSize: '12px', fontWeight: 'bold'}}>↗ +15% last week</span></div>
                </div>

                <div className="admin-dashboard__kpi-card" style={{ borderTop: '4px solid #6C63FF', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <div>
                            <div className="admin-dashboard__kpi-title" style={{ fontSize: '10px', fontWeight: 'bold', color: '#888' }}>ARCHIVED APPOINTMENTS</div>
                            <div className="admin-dashboard__kpi-value" style={{ fontSize: '24px', fontWeight: 'bold' }}>{archivedAppointmentsCount}</div>
                        </div>
                        <div style={{ background: '#6C63FF', color: '#fff', borderRadius: '10px', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"></path></svg>
                        </div>
                    </div>
                    <div className="admin-dashboard__kpi-subtitle" style={{ fontSize: '12px', color: '#555' }}>Admin archive records</div>
                    <div className="admin-dashboard__kpi-footer" style={{ marginTop: '4px' }}><span className="admin-dashboard__kpi-trend" style={{color: '#2A7FFF', fontSize: '12px', fontWeight: 'bold'}}>Managed archive</span></div>
                </div>
            </div>

            <section className="admin-dashboard__content-card admin-dashboard-tab__quick-actions-card">
                <div className="admin-dashboard__panel-title">ADMIN ACTIONS</div>
                <div className="admin-dashboard-tab__quick-actions" style={{display: 'flex', gap: '14px'}}>
                    <button type="button" className="admin-dashboard-tab__quick-action-btn" style={{borderRadius:'12px', background:'#fff', border:'1px solid rgba(0,0,0,0.05)', padding:'12px 20px', display:'flex', alignItems:'center', gap:'10px', fontWeight:'bold', flex: 1}} onClick={() => handleTabChange('appointments')}><div style={{background:'#2A7FFF', borderRadius:'10px', width:'36px', height:'36px', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff'}}><svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg></div> Manage Appointments</button>
                    <button type="button" className="admin-dashboard-tab__quick-action-btn" style={{borderRadius:'12px', background:'#fff', border:'1px solid rgba(0,0,0,0.05)', padding:'12px 20px', display:'flex', alignItems:'center', gap:'10px', fontWeight:'bold', flex: 1}} onClick={() => handleTabChange('users')}><div style={{background:'#A55EEA', borderRadius:'10px', width:'36px', height:'36px', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff'}}><svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg></div> Manage Users</button>
                    <button type="button" className="admin-dashboard-tab__quick-action-btn" style={{borderRadius:'12px', background:'#fff', border:'1px solid rgba(0,0,0,0.05)', padding:'12px 20px', display:'flex', alignItems:'center', gap:'10px', fontWeight:'bold', flex: 1}} onClick={() => handleTabChange('reports')}><div style={{background:'#28C76F', borderRadius:'10px', width:'36px', height:'36px', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff'}}><svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg></div> Open Reports</button>
                    <button type="button" className="admin-dashboard-tab__quick-action-btn admin-dashboard-tab__quick-action-btn--secondary" style={{borderRadius:'12px', background:'#fff', border:'1px solid rgba(0,0,0,0.05)', padding:'12px 20px', display:'flex', alignItems:'center', gap:'10px', fontWeight:'bold', flex: 1}} onClick={() => setShowSchedulingPanel((previous) => !previous)}><div style={{background:'#FF9F43', borderRadius:'10px', width:'36px', height:'36px', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff'}}><svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg></div> {showSchedulingPanel ? 'Hide Scheduling Panel' : 'Show Scheduling Panel'}</button>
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

