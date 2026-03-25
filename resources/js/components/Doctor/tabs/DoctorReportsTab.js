import React from 'react';
import { Card } from '../../Common';

function DoctorReportsTab({ appointments }) {
    const totalAppointments = appointments.length;
    const pendingAppointments = appointments.filter((appointment) => appointment.status === 'pending').length;
    const confirmedAppointments = appointments.filter((appointment) => appointment.status === 'confirmed').length;
    const completedAppointments = appointments.filter((appointment) => appointment.status === 'completed').length;

    return (
        <div className="doctor-reports-tab doctor-dashboard__reports-container">
            <div className="doctor-dashboard__reports-grid">
                <Card variant="elevated" className="doctor-dashboard__report-card">
                    <h3>Appointment Summary</h3>
                    <div className="doctor-dashboard__report-stats">
                        <div className="doctor-dashboard__report-stat">
                            <div className="doctor-dashboard__report-stat-label">Total Appointments</div>
                            <div className="doctor-dashboard__report-stat-value">{totalAppointments}</div>
                        </div>
                        <div className="doctor-dashboard__report-stat">
                            <div className="doctor-dashboard__report-stat-label">Completed</div>
                            <div className="doctor-dashboard__report-stat-value" style={{ color: '#2c8a63' }}>{completedAppointments}</div>
                        </div>
                        <div className="doctor-dashboard__report-stat">
                            <div className="doctor-dashboard__report-stat-label">Pending</div>
                            <div className="doctor-dashboard__report-stat-value" style={{ color: '#b97a18' }}>{pendingAppointments}</div>
                        </div>
                        <div className="doctor-dashboard__report-stat">
                            <div className="doctor-dashboard__report-stat-label">Confirmed</div>
                            <div className="doctor-dashboard__report-stat-value" style={{ color: '#3d6f9f' }}>{confirmedAppointments}</div>
                        </div>
                    </div>
                </Card>

                <Card variant="elevated" className="doctor-dashboard__report-card">
                    <h3>Performance Metrics</h3>
                    <div className="doctor-dashboard__report-metrics">
                        <div className="doctor-dashboard__metric">
                            <div className="doctor-dashboard__metric-name">Completion Rate</div>
                            <div className="doctor-dashboard__metric-value">
                                {totalAppointments > 0 ? Math.round((completedAppointments / totalAppointments) * 100) : 0}%
                            </div>
                            <div className="doctor-dashboard__metric-progress">
                                <div
                                    className="doctor-dashboard__metric-progress-bar"
                                    style={{ width: `${totalAppointments > 0 ? (completedAppointments / totalAppointments) * 100 : 0}%` }}
                                />
                            </div>
                        </div>
                        <div className="doctor-dashboard__metric">
                            <div className="doctor-dashboard__metric-name">Pending Rate</div>
                            <div className="doctor-dashboard__metric-value">
                                {totalAppointments > 0 ? Math.round((pendingAppointments / totalAppointments) * 100) : 0}%
                            </div>
                            <div className="doctor-dashboard__metric-progress">
                                <div
                                    className="doctor-dashboard__metric-progress-bar"
                                    style={{ width: `${totalAppointments > 0 ? (pendingAppointments / totalAppointments) * 100 : 0}%`, background: '#b97a18' }}
                                />
                            </div>
                        </div>
                    </div>
                </Card>
            </div>

            <Card variant="elevated" className="doctor-dashboard__report-card-full">
                <h3>Appointment Distribution by Status</h3>
                <div className="doctor-dashboard__status-distribution">
                    <div className="doctor-dashboard__status-item">
                        <span className="doctor-dashboard__status-badge" style={{ background: '#2c8a63' }} />
                        <span className="doctor-dashboard__status-label">Completed</span>
                        <span className="doctor-dashboard__status-count">{completedAppointments}</span>
                        <div className="doctor-dashboard__status-bar">
                            <div
                                className="doctor-dashboard__status-bar-fill"
                                style={{ width: `${totalAppointments > 0 ? (completedAppointments / totalAppointments) * 100 : 0}%`, background: '#2c8a63' }}
                            />
                        </div>
                    </div>
                    <div className="doctor-dashboard__status-item">
                        <span className="doctor-dashboard__status-badge" style={{ background: '#b97a18' }} />
                        <span className="doctor-dashboard__status-label">Pending</span>
                        <span className="doctor-dashboard__status-count">{pendingAppointments}</span>
                        <div className="doctor-dashboard__status-bar">
                            <div
                                className="doctor-dashboard__status-bar-fill"
                                style={{ width: `${totalAppointments > 0 ? (pendingAppointments / totalAppointments) * 100 : 0}%`, background: '#b97a18' }}
                            />
                        </div>
                    </div>
                    <div className="doctor-dashboard__status-item">
                        <span className="doctor-dashboard__status-badge" style={{ background: '#3d6f9f' }} />
                        <span className="doctor-dashboard__status-label">Confirmed</span>
                        <span className="doctor-dashboard__status-count">{confirmedAppointments}</span>
                        <div className="doctor-dashboard__status-bar">
                            <div
                                className="doctor-dashboard__status-bar-fill"
                                style={{ width: `${totalAppointments > 0 ? (confirmedAppointments / totalAppointments) * 100 : 0}%`, background: '#3d6f9f' }}
                            />
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    );
}

export default DoctorReportsTab;
