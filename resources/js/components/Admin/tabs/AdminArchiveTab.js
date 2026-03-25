import React from 'react';

function AdminArchiveTab({
    archiveStatusFilter,
    setArchiveStatusFilter,
    loadArchivedAppointments,
    archiveSort,
    setArchiveSort,
    getSortedAppointments,
    archivedAppointments,
    formatDate,
    getStatusClass,
    handleUnarchiveAppointment,
}) {
    const visibleArchived = getSortedAppointments(archivedAppointments, archiveSort);

    return (
        <div className="admin-archive-tab admin-dashboard__content-card">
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
                        {visibleArchived.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="admin-dashboard__empty-row">No archived appointments found</td>
                            </tr>
                        ) : (
                            visibleArchived.map((appointment) => (
                                <tr key={`archived-${appointment.id}`}>
                                    <td>{appointment.patient?.user?.name || '-'}</td>
                                    <td>Dr. {appointment.doctor?.user?.name || '-'}</td>
                                    <td>{formatDate(appointment.appointment_date)}</td>
                                    <td>{appointment.appointment_time || '-'}</td>
                                    <td><span className={getStatusClass(appointment.status)}>{appointment.status || 'pending'}</span></td>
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
    );
}

export default AdminArchiveTab;
