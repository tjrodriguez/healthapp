import React from 'react';

function AdminReportsTab({ appointments, archivedAppointmentsCount, doctors, users }) {
    const completedCount = appointments.filter((appointment) => appointment.status === 'completed').length;
    const pendingCount = appointments.filter((appointment) => appointment.status === 'pending').length;
    const confirmedCount = appointments.filter((appointment) => appointment.status === 'confirmed').length;

    const metricCards = [
        {
            label: 'Total Appointments',
            value: appointments.length + archivedAppointmentsCount,
            tone: 'neutral',
        },
        {
            label: 'Completed',
            value: completedCount,
            tone: 'success',
        },
        {
            label: 'Pending',
            value: pendingCount,
            tone: 'warning',
        },
        {
            label: 'Confirmed',
            value: confirmedCount,
            tone: 'info',
        },
    ];

    return (
        <div className="admin-reports-tab admin-dashboard__reports-container">
            <h3 className="admin-reports-tab__title">Reports & Analytics</h3>

            <div className="admin-dashboard__stats-grid admin-reports-tab__stats-grid">
                {metricCards.map((metric) => (
                    <div key={metric.label} className="admin-dashboard__stat-card">
                        <div className="admin-dashboard__stat-label">{metric.label}</div>
                        <div className={`admin-dashboard__stat-value admin-reports-tab__metric-value admin-reports-tab__metric-value--${metric.tone}`}>
                            {metric.value}
                        </div>
                    </div>
                ))}
            </div>

            <div className="admin-dashboard__report-section">
                <h4>Appointment Distribution by Status</h4>
                <div className="admin-dashboard__status-breakdown">
                    {['completed', 'confirmed', 'pending', 'cancelled', 'rescheduled'].map((status) => {
                        const count = appointments.filter((a) => a.status === status).length;
                        const total = appointments.length || 1;
                        const percentage = Math.round((count / total) * 100);
                        return (
                            <div key={status} className="admin-dashboard__status-row">
                                <span className="admin-dashboard__status-name">{status.charAt(0).toUpperCase() + status.slice(1)}</span>
                                <div className="admin-dashboard__status-bar">
                                    <div
                                        className="admin-dashboard__status-bar-fill"
                                        style={{
                                            width: `${percentage}%`,
                                            background: status === 'completed' ? 'var(--admin-reports-success, #2c8a63)'
                                                : status === 'confirmed' ? 'var(--admin-reports-info, #3d6f9f)'
                                                    : status === 'pending' ? 'var(--admin-reports-warning, #b97a18)'
                                                        : status === 'cancelled' ? 'var(--admin-reports-danger, #c45145)' : 'var(--admin-reports-muted, #8091a3)'
                                        }}
                                    />
                                </div>
                                <span className="admin-dashboard__status-percent">{percentage}% ({count})</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="admin-dashboard__report-section">
                <h4>Top Doctors by Appointments</h4>
                {doctors.length === 0 ? (
                    <p className="admin-dashboard__empty-note">No doctor data available.</p>
                ) : (
                    <div className="admin-dashboard__top-doctors">
                        {doctors
                            .map((doctor) => ({
                                ...doctor,
                                appointmentCount: appointments.filter((a) => a.doctor_id === doctor.id).length,
                            }))
                            .sort((a, b) => b.appointmentCount - a.appointmentCount)
                            .slice(0, 5)
                            .map((doctor, index) => (
                                <div key={doctor.id} className="admin-dashboard__doctor-row">
                                    <span className="admin-dashboard__rank">#{index + 1}</span>
                                    <span className="admin-dashboard__doctor-name">{doctor.name}</span>
                                    <span className="admin-dashboard__doctor-count">{doctor.appointmentCount} appointments</span>
                                </div>
                            ))}
                    </div>
                )}
            </div>

            <div className="admin-dashboard__report-section">
                <h4>User Statistics</h4>
                <div className="admin-dashboard__user-stats">
                    <div className="admin-dashboard__user-stat-item">
                        <span className="admin-dashboard__user-stat-label">Total Users</span>
                        <span className="admin-dashboard__user-stat-value">{users.length}</span>
                    </div>
                    <div className="admin-dashboard__user-stat-item">
                        <span className="admin-dashboard__user-stat-label">Patients</span>
                        <span className="admin-dashboard__user-stat-value">{users.filter((u) => u.role === 'patient').length}</span>
                    </div>
                    <div className="admin-dashboard__user-stat-item">
                        <span className="admin-dashboard__user-stat-label">Doctors</span>
                        <span className="admin-dashboard__user-stat-value">{users.filter((u) => u.role === 'doctor').length}</span>
                    </div>
                    <div className="admin-dashboard__user-stat-item">
                        <span className="admin-dashboard__user-stat-label">Admins</span>
                        <span className="admin-dashboard__user-stat-value">{users.filter((u) => u.role === 'admin').length}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminReportsTab;
