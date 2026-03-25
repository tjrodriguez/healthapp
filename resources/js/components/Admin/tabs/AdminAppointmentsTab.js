import React from 'react';

function AdminAppointmentsTab({
    handleTabChange,
    appointmentStatusFilter,
    setAppointmentStatusFilter,
    loadAppointments,
    appointmentSort,
    setAppointmentSort,
    visibleAppointments,
    formatDate,
    getStatusClass,
    handleArchiveAppointment,
}) {
    return (
        <div className="admin-appointments-tab admin-dashboard__content-card">
            <div className="admin-dashboard__content-header">
                <h3>Appointments</h3>
                <button type="button" className="admin-dashboard__btn-add" onClick={() => handleTabChange('archive')}>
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
                                    <td><span className={getStatusClass(appointment.status)}>{appointment.status || 'pending'}</span></td>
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
    );
}

export default AdminAppointmentsTab;
