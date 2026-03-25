import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Breadcrumbs from '../Common/Breadcrumbs';
import { FormField, Button, Card, Alert, LoadingSpinner } from '../Common';

function BookAppointment() {
    const navigate = useNavigate();
    const [doctors, setDoctors] = useState([]);
    const [specializations, setSpecializations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [availableSlots, setAvailableSlots] = useState([]);
    
    const [formData, setFormData] = useState({
        specialization_id: '',
        doctor_id: '',
        appointment_date: '',
        appointment_time: '',
        reason: ''
    });

    const weekDayToIndex = {
        Sunday: 0,
        Monday: 1,
        Tuesday: 2,
        Wednesday: 3,
        Thursday: 4,
        Friday: 5,
        Saturday: 6
    };

    const isScheduleAvailable = (schedule) => (
        schedule?.is_available === true
        || schedule?.is_available === 1
        || schedule?.is_available === '1'
    );

    const getLocalTodayKey = () => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const getWeekDayFromDateInput = (dateInput) => {
        const [year, month, day] = (dateInput || '').split('-').map(Number);
        if (!year || !month || !day) return null;
        return new Date(year, month - 1, day).getDay();
    };

    const formatTime12Hour = (timeValue) => {
        if (!timeValue) return '-';
        const [hoursRaw, minutesRaw] = String(timeValue).split(':');
        const hours = Number(hoursRaw);
        const minutes = Number(minutesRaw);

        if (Number.isNaN(hours) || Number.isNaN(minutes)) {
            return timeValue;
        }

        const meridiem = hours >= 12 ? 'PM' : 'AM';
        const hour12 = hours % 12 === 0 ? 12 : hours % 12;
        const minuteText = String(minutes).padStart(2, '0');

        return `${hour12}:${minuteText} ${meridiem}`;
    };

    useEffect(() => {
        loadSpecializations();
        loadDoctors();
    }, []);

    useEffect(() => {
        if (formData.doctor_id && formData.appointment_date) {
            loadAvailableSlots(formData.doctor_id, formData.appointment_date);
            return;
        }

        setAvailableSlots([]);
    }, [formData.doctor_id, formData.appointment_date]);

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

    const loadAvailableSlots = async (doctorId, appointmentDate) => {
        try {
            setSlotsLoading(true);
            const response = await api.get(`/doctors/${doctorId}/availability`, {
                params: { date: appointmentDate }
            });

            setAvailableSlots(response.data.data || []);
        } catch (requestError) {
            console.error('Failed to load available slots:', requestError);
            setAvailableSlots([]);
        } finally {
            setSlotsLoading(false);
        }
    };

    const handleSpecializationChange = (e) => {
        const specializationId = e.target.value;
        setFormData({
            ...formData,
            specialization_id: specializationId,
            doctor_id: '',
            appointment_time: ''
        });
        setAvailableSlots([]);
        loadDoctors(specializationId);
    };

    const handleDoctorChange = (e) => {
        setError('');
        setFormData({
            ...formData,
            doctor_id: e.target.value,
            appointment_date: '',
            appointment_time: ''
        });
        setAvailableSlots([]);
    };

    const handleDateChange = (e) => {
        const selectedDate = e.target.value;
        const selectedDoctor = doctors.find((doctor) => String(doctor.id) === String(formData.doctor_id));
        const availableDays = (selectedDoctor?.schedules || [])
            .filter((schedule) => isScheduleAvailable(schedule))
            .map((schedule) => schedule.day_of_week);

        if (selectedDate && selectedDoctor) {
            const selectedWeekDay = getWeekDayFromDateInput(selectedDate);
            const allowedDayIndexes = availableDays
                .map((dayName) => weekDayToIndex[dayName])
                .filter((dayIndex) => dayIndex !== undefined);

            if (allowedDayIndexes.length > 0 && !allowedDayIndexes.includes(selectedWeekDay)) {
                setError('Selected date is outside this doctor\'s weekly schedule. Please choose an available weekday.');
                setFormData({
                    ...formData,
                    appointment_date: '',
                    appointment_time: ''
                });
                setAvailableSlots([]);
                return;
            }
        }

        setError('');
        setFormData({
            ...formData,
            appointment_date: selectedDate,
            appointment_time: ''
        });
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
    const today = getLocalTodayKey();
    const selectedDoctor = doctors.find((doctor) => String(doctor.id) === String(formData.doctor_id));
    const availableWeekdays = (selectedDoctor?.schedules || [])
        .filter((schedule) => isScheduleAvailable(schedule))
        .map((schedule) => schedule.day_of_week);

    if (loading) {
        return <LoadingSpinner size="lg" message="Loading doctors and specializations..." />;
    }

    return (
        <div className="book-appointment" style={{ padding: '20px' }}>
            <Breadcrumbs
                items={[
                    { label: 'Home', to: '/patient/dashboard' },
                    { label: 'Book Appointment' },
                ]}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '30px' }}>
                <div>
                    <h1>Book Appointment</h1>
                    <p style={{ color: '#666', marginBottom: '10px' }}>Select only doctor-defined available slots.</p>
                </div>
                <Button onClick={() => navigate('/patient/dashboard')} variant="ghost">
                    ← Back to Dashboard
                </Button>
            </div>

            <Card variant="elevated">
                {error && (
                    <Alert variant="danger" closeable onClose={() => setError('')}>
                        {error}
                    </Alert>
                )}

                {success && (
                    <Alert variant="success" closeable onClose={() => setSuccess('')}>
                        {success}
                    </Alert>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '20px' }}>
                    <div>
                        <label style={{ fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>Specialization</label>
                        <select
                            name="specialization_id"
                            value={formData.specialization_id}
                            onChange={handleSpecializationChange}
                            required
                            style={{
                                width: '100%',
                                padding: '8px 12px',
                                border: '1px solid #ddd',
                                borderRadius: '4px',
                                fontSize: '14px',
                                fontFamily: 'Nunito, sans-serif'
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

                    <div>
                        <label style={{ fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>Doctor</label>
                        <select
                            name="doctor_id"
                            value={formData.doctor_id}
                            onChange={handleDoctorChange}
                            required
                            disabled={!formData.specialization_id || doctors.length === 0}
                            style={{
                                width: '100%',
                                padding: '8px 12px',
                                border: '1px solid #ddd',
                                borderRadius: '4px',
                                fontSize: '14px',
                                fontFamily: 'Nunito, sans-serif',
                                opacity: !formData.specialization_id || doctors.length === 0 ? 0.6 : 1,
                                cursor: !formData.specialization_id || doctors.length === 0 ? 'not-allowed' : 'pointer'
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
                            <p style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                                No doctors available for this specialization
                            </p>
                        )}
                    </div>

                    <div>
                        <label style={{ fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>Appointment Date</label>
                        <input
                            type="date"
                            name="appointment_date"
                            value={formData.appointment_date}
                            onChange={handleDateChange}
                            min={today}
                            disabled={!formData.doctor_id}
                            style={{
                                width: '100%',
                                padding: '8px 12px',
                                border: '1px solid #ddd',
                                borderRadius: '4px',
                                fontSize: '14px',
                                fontFamily: 'Nunito, sans-serif'
                            }}
                            required
                        />
                        {!!formData.doctor_id && availableWeekdays.length > 0 && (
                            <p style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                                Available weekdays: {availableWeekdays.join(', ')}
                            </p>
                        )}
                        {!!formData.doctor_id && availableWeekdays.length === 0 && (
                            <p style={{ fontSize: '12px', color: '#d9534f', marginTop: '4px' }}>
                                This doctor has no active weekly schedule configured.
                            </p>
                        )}
                    </div>

                    <div>
                        <label style={{ fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>Available Time Slot</label>
                        <select
                            name="appointment_time"
                            value={formData.appointment_time}
                            onChange={handleChange}
                            required
                            disabled={!formData.doctor_id || !formData.appointment_date || slotsLoading || availableSlots.length === 0}
                            style={{
                                width: '100%',
                                padding: '8px 12px',
                                border: '1px solid #ddd',
                                borderRadius: '4px',
                                fontSize: '14px',
                                fontFamily: 'Nunito, sans-serif'
                            }}
                        >
                            <option value="">
                                {slotsLoading
                                    ? 'Loading available slots...'
                                    : 'Select 1 Hour 30 Minutes Time Slot'}
                            </option>
                            {availableSlots.map((slot) => (
                                <option key={slot} value={slot}>
                                    {formatTime12Hour(slot)}
                                </option>
                            ))}
                        </select>
                        {!!formData.doctor_id && !!formData.appointment_date && !slotsLoading && availableSlots.length === 0 && (
                            <p style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                                No available slots for the selected doctor and date.
                            </p>
                        )}
                    </div>

                    <div>
                        <label style={{ fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>Reason for Visit</label>
                        <textarea
                            name="reason"
                            value={formData.reason}
                            onChange={handleChange}
                            required
                            rows="4"
                            placeholder="Please describe your symptoms or reason for consultation..."
                            style={{
                                width: '100%',
                                padding: '8px 12px',
                                border: '1px solid #ddd',
                                borderRadius: '4px',
                                fontSize: '14px',
                                fontFamily: 'Nunito, sans-serif',
                                resize: 'vertical'
                            }}
                        />
                    </div>

                    <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        fullWidth
                        loading={submitting}
                        disabled={submitting || slotsLoading || !formData.appointment_time}
                    >
                        {submitting ? 'Booking Appointment...' : 'Book Appointment'}
                    </Button>
                </form>
            </Card>
        </div>
    );
}

export default BookAppointment;
