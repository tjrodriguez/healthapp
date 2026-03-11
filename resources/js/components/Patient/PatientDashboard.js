import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

function PatientDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [showDetails, setShowDetails] = useState(false);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            const [appointmentsRes, dashboardRes] = await Promise.all([
                api.get('/patient/appointments'),
                api.get('/patient/dashboard')
            ]);
            setAppointments(appointmentsRes.data.data || []);
            setStats(dashboardRes.data.data?.stats || {});
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCancelAppointment = async (appointmentId) => {
        if (!confirm('Are you sure you want to cancel this appointment?')) return;
        
        try {
            await api.delete(`/patient/appointments/${appointmentId}`);
            loadDashboardData();
            alert('Appointment cancelled successfully');
        } catch (error) {
            console.error('Failed to cancel appointment:', error);
            alert('Failed to cancel appointment');
        }
    };

    const handleBookAppointment = () => {
        navigate('/patient/book-appointment');
    };

    const filteredAppointments = appointments.filter(apt => {
        if (filter === 'all') return true;
        return apt.status === filter;
    });

    const viewDetails = (appointment) => {
        setSelectedAppointment(appointment);
        setShowDetails(true);
    };

    return (
        <div className="patient-dashboard">
            {/* Header */}
            <div className="patient-dashboard__header">
                <div className="patient-dashboard__header-content">
                    <h1>Patient Dashboard</h1>
                    <p>Welcome, {user?.name}!</p>
                </div>
                <button onClick={logout} className="patient-dashboard__header-logout">
                    Logout
                </button>
            </div>

            {/* Stats Cards */}
            <div className="patient-dashboard__stats-grid">
                <div className="patient-dashboard__stat-card patient-dashboard__stat-card--primary">
                    <h4>Total Appointments</h4>
                    <p>{stats.total_appointments || 0}</p>
                </div>
                <div className="patient-dashboard__stat-card patient-dashboard__stat-card--warning">
                    <h4>Upcoming</h4>
                    <p>{stats.upcoming_appointments || 0}</p>
                </div>
                <div className="patient-dashboard__stat-card patient-dashboard__stat-card--success">
                    <h4>Completed</h4>
                    <p>{stats.completed_appointments || 0}</p>
                </div>
                <div className="patient-dashboard__stat-card patient-dashboard__stat-card--info">
                    <h4>Cancelled</h4>
                    <p>{stats.cancelled_appointments || 0}</p>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="patient-dashboard__actions">
                <button onClick={handleBookAppointment} className="patient-dashboard__btn-book">
                    + Book New Appointment
                </button>
            </div>

            {/* Filters */}
            <div className="patient-dashboard__filters">
                {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(status => (
                    <button
                        key={status}
                        onClick={() => setFilter(status)}
                        className={`patient-dashboard__filter-btn ${filter === status ? 'patient-dashboard__filter-btn--active' : ''}`}
                    >
                        {status}
                    </button>
                ))}
            </div>

            {/* Appointments List */}
            <div className="patient-dashboard__appointments">
                <h3>Your Appointments</h3>
                {loading ? (
                    <div className="patient-dashboard__loading">Loading appointments...</div>
                ) : filteredAppointments.length === 0 ? (
                    <div className="patient-dashboard__empty">
                        No appointments found. {filter !== 'all' && 'Try a different filter or '} Book your first appointment!
                    </div>
                ) : (
                    <div className="patient-dashboard__appointment-list">
                        {filteredAppointments.map(appointment => (
                            <div key={appointment.id} className="patient-dashboard__appointment-card" onClick={() => viewDetails(appointment)}>
                                <div className="patient-dashboard__appointment-content">
                                    <div className="patient-dashboard__appointment-details">
                                        <h4>Dr. {appointment.doctor?.user?.name}</h4>
                                        <p><strong>Specialization:</strong> {appointment.doctor?.specialization?.name}</p>
                                        <p><strong>Date:</strong> {new Date(appointment.appointment_date).toLocaleDateString('en-US', { 
                                            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
                                        })}</p>
                                        <p><strong>Time:</strong> {appointment.appointment_time}</p>
                                        {appointment.reason && <p><strong>Reason:</strong> {appointment.reason}</p>}
                                    </div>
                                    <div className="patient-dashboard__appointment-actions">
                                        <span className={`patient-dashboard__status-badge--${appointment.status}`}>
                                            {appointment.status}
                                        </span>
                                        {(appointment.status === 'pending' || appointment.status === 'confirmed') && (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleCancelAppointment(appointment.id);
                                                }}
                                                className="patient-dashboard__btn-cancel"
                                            >
                                                Cancel
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Appointment Details Modal */}
            {showDetails && selectedAppointment && (
                <div className="modal__overlay" onClick={() => setShowDetails(false)}>
                    <div className="modal__content" onClick={(e) => e.stopPropagation()}>
                        <h3>Appointment Details</h3>
                        <div className="patient-dashboard__modal-details">
                            <p><strong>Doctor:</strong> Dr. {selectedAppointment.doctor?.user?.name}</p>
                            <p><strong>Specialization:</strong> {selectedAppointment.doctor?.specialization?.name}</p>
                            <p><strong>Date:</strong> {new Date(selectedAppointment.appointment_date).toLocaleDateString()}</p>
                            <p><strong>Time:</strong> {selectedAppointment.appointment_time}</p>
                            <p><strong>Status:</strong> <span style={{ textTransform: 'capitalize' }}>{selectedAppointment.status}</span></p>
                            {selectedAppointment.reason && <p><strong>Reason:</strong> {selectedAppointment.reason}</p>}
                            {selectedAppointment.notes && <p><strong>Doctor's Notes:</strong> {selectedAppointment.notes}</p>}
                            {selectedAppointment.diagnosis && <p><strong>Diagnosis:</strong> {selectedAppointment.diagnosis}</p>}
                            {selectedAppointment.prescription && <p><strong>Prescription:</strong> {selectedAppointment.prescription}</p>}
                        </div>
                        <button onClick={() => setShowDetails(false)} className="modal__btn-close">
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PatientDashboard;
