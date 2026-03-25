import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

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

    return (
        <div className="book-appointment">
            <div className="book-appointment__header">
                <div className="book-appointment__header-content">
                    <h1>Book Appointment</h1>
                    <p>Select only doctor-defined available slots.</p>
                </div>
                <button
                    onClick={() => navigate('/patient/dashboard')}
                    className="book-appointment__header-back"
                >
                    Back to Dashboard
                </button>
            </div>

            <div className="book-appointment__form">
                {error && (
                    <div className="book-appointment__alert book-appointment__alert--error">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="book-appointment__alert book-appointment__alert--success">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="book-appointment__form-group">
                        <label>
                            Specialization
                        </label>
                        <select
                            name="specialization_id"
                            value={formData.specialization_id}
                            onChange={handleSpecializationChange}
                            required
                        >
                            <option value="">Select Specialization</option>
                            {specializations.map(spec => (
                                <option key={spec.id} value={spec.id}>
                                    {spec.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="book-appointment__form-group">
                        <label>
                            Doctor
                        </label>
                        <select
                            name="doctor_id"
                            value={formData.doctor_id}
                            onChange={handleDoctorChange}
                            required
                            disabled={!formData.specialization_id || doctors.length === 0}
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
                            <p className="book-appointment__hint">
                                No doctors available for this specialization
                            </p>
                        )}
                    </div>

                    <div className="book-appointment__form-group">
                        <label>
                            Appointment Date
                        </label>
                        <input
                            type="date"
                            name="appointment_date"
                            value={formData.appointment_date}
                            onChange={handleDateChange}
                            min={today}
                            disabled={!formData.doctor_id}
                            required
                        />
                        {!!formData.doctor_id && availableWeekdays.length > 0 && (
                            <p className="book-appointment__hint">
                                Available weekdays: {availableWeekdays.join(', ')}
                            </p>
                        )}
                        {!!formData.doctor_id && availableWeekdays.length === 0 && (
                            <p className="book-appointment__hint">
                                This doctor has no active weekly schedule configured.
                            </p>
                        )}
                    </div>

                    <div className="book-appointment__form-group">
                        <label>
                            Available Time Slot
                        </label>
                        <select
                            name="appointment_time"
                            value={formData.appointment_time}
                            onChange={handleChange}
                            required
                            disabled={!formData.doctor_id || !formData.appointment_date || slotsLoading || availableSlots.length === 0}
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
                            <p className="book-appointment__hint">
                                No available slots for the selected doctor and date.
                            </p>
                        )}
                    </div>

                    <div className="book-appointment__form-group">
                        <label>
                            Reason for Visit
                        </label>
                        <textarea
                            name="reason"
                            value={formData.reason}
                            onChange={handleChange}
                            required
                            rows="4"
                            placeholder="Please describe your symptoms or reason for consultation..."
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting || slotsLoading || !formData.appointment_time}
                        className="book-appointment__btn-submit"
                    >
                        {submitting ? 'Booking...' : 'Book Appointment'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default BookAppointment;
