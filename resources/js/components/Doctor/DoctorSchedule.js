import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

function DoctorSchedule() {
    const navigate = useNavigate();
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [editMode, setEditMode] = useState(null);
    
    const [formData, setFormData] = useState({
        day_of_week: 'Monday',
        start_time: '09:00',
        end_time: '17:00',
        is_available: true
    });

    const daysOfWeek = [
        'Monday', 'Tuesday', 'Wednesday', 'Thursday', 
        'Friday', 'Saturday', 'Sunday'
    ];

    useEffect(() => {
        loadSchedules();
    }, []);

    const loadSchedules = async () => {
        try {
            const response = await api.get('/doctor-schedules');
            setSchedules(response.data.data || []);
        } catch (error) {
            console.error('Failed to load schedules:', error);
            setError('Failed to load schedules');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setSubmitting(true);

        try {
            if (editMode) {
                await api.put(`/doctor-schedules/${editMode}`, formData);
                setSuccess('Schedule updated successfully!');
            } else {
                await api.post('/doctor-schedules', formData);
                setSuccess('Schedule created successfully!');
            }
            
            resetForm();
            loadSchedules();
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to save schedule');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (schedule) => {
        setEditMode(schedule.id);
        setFormData({
            day_of_week: schedule.day_of_week,
            start_time: schedule.start_time.substring(0, 5),
            end_time: schedule.end_time.substring(0, 5),
            is_available: schedule.is_available
        });
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this schedule?')) {
            return;
        }

        try {
            await api.delete(`/doctor-schedules/${id}`);
            setSuccess('Schedule deleted successfully!');
            loadSchedules();
        } catch (error) {
            setError('Failed to delete schedule');
        }
    };

    const resetForm = () => {
        setEditMode(null);
        setFormData({
            day_of_week: 'Monday',
            start_time: '09:00',
            end_time: '17:00',
            is_available: true
        });
    };

    return (
        <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '30px'
            }}>
                <h1>Manage Schedule</h1>
                <button
                    onClick={() => navigate('/doctor/dashboard')}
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

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div style={{
                    backgroundColor: 'white',
                    padding: '30px',
                    borderRadius: '8px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                    <h3>{editMode ? 'Edit Schedule' : 'Add New Schedule'}</h3>
                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                                Day of Week
                            </label>
                            <select
                                name="day_of_week"
                                value={formData.day_of_week}
                                onChange={handleChange}
                                required
                                style={{
                                    width: '100%',
                                    padding: '10px',
                                    border: '1px solid #ddd',
                                    borderRadius: '4px',
                                    fontSize: '14px'
                                }}
                            >
                                {daysOfWeek.map(day => (
                                    <option key={day} value={day}>
                                        {day.charAt(0).toUpperCase() + day.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                                Start Time
                            </label>
                            <input
                                type="time"
                                name="start_time"
                                value={formData.start_time}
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
                                End Time
                            </label>
                            <input
                                type="time"
                                name="end_time"
                                value={formData.end_time}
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
                            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    name="is_available"
                                    checked={formData.is_available}
                                    onChange={handleChange}
                                    style={{ marginRight: '8px' }}
                                />
                                Available
                            </label>
                        </div>

                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button
                                type="submit"
                                disabled={submitting}
                                style={{
                                    flex: 1,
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
                                {submitting ? 'Saving...' : editMode ? 'Update' : 'Add Schedule'}
                            </button>
                            {editMode && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    style={{
                                        padding: '12px 20px',
                                        backgroundColor: '#6c757d',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                <div style={{
                    backgroundColor: 'white',
                    padding: '30px',
                    borderRadius: '8px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                    <h3>Your Schedules</h3>
                    {loading ? (
                        <p>Loading schedules...</p>
                    ) : schedules.length === 0 ? (
                        <p>No schedules set. Add your first schedule!</p>
                    ) : (
                        <div>
                            {schedules.map(schedule => (
                                <div key={schedule.id} style={{
                                    padding: '15px',
                                    border: '1px solid #ddd',
                                    borderRadius: '4px',
                                    marginBottom: '10px',
                                    backgroundColor: schedule.is_available ? '#f8f9fa' : '#ffebee'
                                }}>
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center'
                                    }}>
                                        <div>
                                            <p style={{ margin: '0 0 5px', fontWeight: 'bold', textTransform: 'capitalize' }}>
                                                {schedule.day_of_week}
                                            </p>
                                            <p style={{ margin: '0 0 5px' }}>
                                                {schedule.start_time.substring(0, 5)} - {schedule.end_time.substring(0, 5)}
                                            </p>
                                            <p style={{ margin: 0, fontSize: '12px' }}>
                                                <span style={{
                                                    padding: '2px 8px',
                                                    borderRadius: '3px',
                                                    backgroundColor: schedule.is_available ? '#d4edda' : '#f8d7da',
                                                    color: schedule.is_available ? '#155724' : '#721c24'
                                                }}>
                                                    {schedule.is_available ? 'Available' : 'Unavailable'}
                                                </span>
                                            </p>
                                        </div>
                                        <div style={{ display: 'flex', gap: '5px' }}>
                                            <button
                                                onClick={() => handleEdit(schedule)}
                                                style={{
                                                    padding: '6px 12px',
                                                    backgroundColor: '#007bff',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    fontSize: '12px'
                                                }}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(schedule.id)}
                                                style={{
                                                    padding: '6px 12px',
                                                    backgroundColor: '#dc3545',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    fontSize: '12px'
                                                }}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default DoctorSchedule;
