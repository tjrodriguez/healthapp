import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

function DoctorDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAppointments();
    }, []);

    const loadAppointments = async () => {
        try {
            const response = await api.get('/doctor/appointments');
            setAppointments(response.data.data || []);
        } catch (error) {
            console.error('Failed to load appointments:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (appointmentId, status) => {
        try {
            await api.put(`/doctor/appointments/${appointmentId}/status`, { status });
            loadAppointments();
        } catch (error) {
            console.error('Failed to update status:', error);
        }
    };

    return (
        <div className="doctor-dashboard">
            <div className="doctor-dashboard__header">
                <div className="doctor-dashboard__header-content">
                    <h1>Doctor Dashboard</h1>
                </div>
                <button onClick={logout} className="doctor-dashboard__header-logout">
                    Logout
                </button>
            </div>

            <div className="doctor-dashboard__profile">
                <h3>Welcome, Dr. {user?.name}!</h3>
                {user?.doctor && (
                    <>
                        <p>Specialization: {user.doctor.specialization?.name}</p>
                        <p>License: {user.doctor.license_number}</p>
                    </>
                )}
            </div>

            <div className="doctor-dashboard__schedule-section">
                <h3>Your Schedule</h3>
                <p>Manage your appointments and schedules here.</p>
                <button onClick={() => navigate('/doctor/schedule')} className="doctor-dashboard__btn-schedule">
                    Manage Weekly Schedule
                </button>
            </div>

            <div className="doctor-dashboard__appointments">
                <h3>Appointments</h3>
                {loading ? (
                    <div className="doctor-dashboard__loading">Loading appointments...</div>
                ) : appointments.length === 0 ? (
                    <p className="doctor-dashboard__empty">No appointments scheduled.</p>
                ) : (
                    <div className="doctor-dashboard__appointment-list">
                        {appointments.map(appointment => (
                            <div key={appointment.id} className="doctor-dashboard__appointment-card">
                                <p><strong>Patient:</strong> {appointment.patient?.user?.name}</p>
                                <p><strong>Date:</strong> {appointment.appointment_date}</p>
                                <p><strong>Time:</strong> {appointment.appointment_time}</p>
                                <p>
                                    <strong>Status:</strong>{' '}
                                    <span className={`doctor-dashboard__status-badge--${appointment.status}`}>
                                        {appointment.status}
                                    </span>
                                </p>
                                {appointment.reason && <p><strong>Reason:</strong> {appointment.reason}</p>}
                                
                                {appointment.status === 'pending' && (
                                    <div className="doctor-dashboard__appointment-actions">
                                        <button
                                            onClick={() => handleUpdateStatus(appointment.id, 'confirmed')}
                                            className="doctor-dashboard__btn-confirm"
                                        >
                                            Confirm
                                        </button>
                                        <button
                                            onClick={() => handleUpdateStatus(appointment.id, 'cancelled')}
                                            className="doctor-dashboard__btn-cancel"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                )}
                                
                                {appointment.status === 'confirmed' && (
                                    <div className="doctor-dashboard__appointment-actions">
                                        <button
                                            onClick={() => handleUpdateStatus(appointment.id, 'completed')}
                                            className="doctor-dashboard__btn-confirm"
                                        >
                                            Mark as Completed
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default DoctorDashboard;
