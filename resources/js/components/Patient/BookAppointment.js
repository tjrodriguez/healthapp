import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

function BookAppointment() {
    const navigate = useNavigate();
    const [doctors, setDoctors] = useState([]);
    const [specializations, setSpecializations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    
    const [formData, setFormData] = useState({
        specialization_id: '',
        doctor_id: '',
        appointment_date: '',
        appointment_time: '',
        reason: ''
    });

    useEffect(() => {
        loadSpecializations();
        loadDoctors();
    }, []);

    const loadSpecializations = async () => {
        try {
            const response = await api.get('/specializations');
            setSpecializations(response.data.data || []);
        } catch (error) {
            console.error('Failed to load specializations:', error);
        }
    };

    const loadDoctors = async (specializationId = null) => {
        try {
            const url = specializationId 
                ? `/doctors?specialization_id=${specializationId}`
                : '/doctors';
            const response = await api.get(url);
            setDoctors(response.data.data || []);
        } catch (error) {
            console.error('Failed to load doctors:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSpecializationChange = (e) => {
        const specializationId = e.target.value;
        setFormData({ ...formData, specialization_id: specializationId, doctor_id: '' });
        loadDoctors(specializationId);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setSubmitting(true);

        try {
            await api.post('/patient/appointments/book', {
                doctor_id: formData.doctor_id,
                appointment_date: formData.appointment_date,
                appointment_time: formData.appointment_time,
                reason: formData.reason
            });
            setSuccess('Appointment booked successfully!');
            setTimeout(() => {
                navigate('/patient/dashboard');
            }, 2000);
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to book appointment');
        } finally {
            setSubmitting(false);
        }
    };

    // Get minimum date (today)
    const today = new Date().toISOString().split('T')[0];

    return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '30px'
            }}>
                <h1>Book Appointment</h1>
                <button
                    onClick={() => navigate('/patient/dashboard')}
                    style={{
                        padding: '10px 20px',
                        backgroundColor: '#6c757d',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                    }}
                >
                    Back to Dashboard
                </button>
            </div>

            <div style={{
                backgroundColor: 'white',
                padding: '30px',
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
                {error && (
                    <div style={{
                        padding: '15px',
                        backgroundColor: '#ffebee',
                        color: '#c62828',
                        borderRadius: '4px',
                        marginBottom: '20px'
                    }}>
                        {error}
                    </div>
                )}

                {success && (
                    <div style={{
                        padding: '15px',
                        backgroundColor: '#d4edda',
                        color: '#155724',
                        borderRadius: '4px',
                        marginBottom: '20px'
                    }}>
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                            Specialization
                        </label>
                        <select
                            name="specialization_id"
                            value={formData.specialization_id}
                            onChange={handleSpecializationChange}
                            required
                            style={{
                                width: '100%',
                                padding: '10px',
                                border: '1px solid #ddd',
                                borderRadius: '4px',
                                fontSize: '14px'
                            }}
                        >
                            <option value="">Select Specialization</option>
                            {specializations.map(spec => (
                                <option key={spec.id} value={spec.id}>
                                    {spec.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                            Doctor
                        </label>
                        <select
                            name="doctor_id"
                            value={formData.doctor_id}
                            onChange={handleChange}
                            required
                            disabled={!formData.specialization_id || doctors.length === 0}
                            style={{
                                width: '100%',
                                padding: '10px',
                                border: '1px solid #ddd',
                                borderRadius: '4px',
                                fontSize: '14px',
                                backgroundColor: !formData.specialization_id || doctors.length === 0 ? '#f5f5f5' : 'white'
                            }}
                        >
                            <option value="">Select Doctor</option>
                            {doctors.map(doctor => (
                                <option key={doctor.id} value={doctor.id}>
                                    Dr. {doctor.user?.name} - {doctor.specialization?.name}
                                    {doctor.consultation_fee && ` ($${doctor.consultation_fee})`}
                                </option>
                            ))}
                        </select>
                        {formData.specialization_id && doctors.length === 0 && (
                            <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                                No doctors available for this specialization
                            </p>
                        )}
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                            Appointment Date
                        </label>
                        <input
                            type="date"
                            name="appointment_date"
                            value={formData.appointment_date}
                            onChange={handleChange}
                            min={today}
                            required
                            style={{
                                width: '100%',
                                padding: '10px',
                                border: '1px solid #ddd',
                                borderRadius: '4px',
                                fontSize: '14px'
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                            Preferred Time
                        </label>
                        <input
                            type="time"
                            name="appointment_time"
                            value={formData.appointment_time}
                            onChange={handleChange}
                            required
                            style={{
                                width: '100%',
                                padding: '10px',
                                border: '1px solid #ddd',
                                borderRadius: '4px',
                                fontSize: '14px'
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                            Reason for Visit
                        </label>
                        <textarea
                            name="reason"
                            value={formData.reason}
                            onChange={handleChange}
                            required
                            rows="4"
                            style={{
                                width: '100%',
                                padding: '10px',
                                border: '1px solid #ddd',
                                borderRadius: '4px',
                                fontSize: '14px',
                                resize: 'vertical'
                            }}
                            placeholder="Please describe your symptoms or reason for consultation..."
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        style={{
                            width: '100%',
                            padding: '12px',
                            backgroundColor: submitting ? '#ccc' : '#28a745',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            fontSize: '16px',
                            fontWeight: '500',
                            cursor: submitting ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {submitting ? 'Booking...' : 'Book Appointment'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default BookAppointment;
