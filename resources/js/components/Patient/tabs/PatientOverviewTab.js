import React from 'react';
import { Badge, LoadingSpinner, Button } from '../../Common';

function PatientOverviewTab({
    stats,
    loading,
    filteredAppointments,
    upcomingAppointments,
    filter,
    setFilter,
    handleBookAppointment,
    viewDetails,
    handleCancelAppointment,
    formatDate,
    formatTime12Hour,
}) {
    return (
        <div className="patient-overview-tab">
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
                        <Button type="button" variant="primary" onClick={() => handleBookAppointment()}>
                            + Book New Appointment
                        </Button>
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
                                        <td colSpan="6" style={{ padding: '40px', textAlign: 'center' }}>
                                            <LoadingSpinner size="lg" message="Loading appointments..." />
                                        </td>
                                    </tr>
                                ) : filteredAppointments.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="patient-dashboard__empty-row">No appointments found</td>
                                    </tr>
                                ) : (
                                    filteredAppointments.map((appointment) => (
                                        <tr key={appointment.id} onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.click(); } }} onClick={() => viewDetails(appointment)} role="button" tabIndex={0} className="patient-dashboard__table-row-clickable">
                                            <td>Dr. {appointment.doctor?.user?.name || '-'}</td>
                                            <td>{appointment.doctor?.specialization?.name || '-'}</td>
                                            <td>{formatDate(appointment.appointment_date)}</td>
                                            <td>{formatTime12Hour(appointment.appointment_time)}</td>
                                            <td>
                                                <Badge variant={appointment.status === 'completed' ? 'success' : appointment.status === 'cancelled' ? 'danger' : appointment.status === 'confirmed' ? 'info' : 'warning'}>
                                                    {appointment.status}
                                                </Badge>
                                            </td>
                                            <td>
                                                {(appointment.status === 'pending' || appointment.status === 'confirmed') ? (
                                                    <Button
                                                        type="button"
                                                        variant="danger"
                                                        size="sm"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleCancelAppointment(appointment.id);
                                                        }}
                                                    >
                                                        Cancel
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        type="button"
                                                        variant="secondary"
                                                        size="sm"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            viewDetails(appointment);
                                                        }}
                                                    >
                                                        View
                                                    </Button>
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
                                <li key={`upcoming-${appointment.id}`} className="patient-dashboard__upcoming-item" onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.click(); } }} onClick={() => viewDetails(appointment)} role="button" tabIndex={0}>
                                    <div>
                                        <div className="patient-dashboard__upcoming-time">{formatDate(appointment.appointment_date)} {formatTime12Hour(appointment.appointment_time)}</div>
                                        <div className="patient-dashboard__upcoming-doctor">Dr. {appointment.doctor?.user?.name || '-'}</div>
                                    </div>
                                    <Badge variant={appointment.status === 'completed' ? 'success' : appointment.status === 'cancelled' ? 'danger' : appointment.status === 'confirmed' ? 'info' : 'warning'}>
                                        {appointment.status}
                                    </Badge>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </div>
    );
}

export default React.memo(PatientOverviewTab);
