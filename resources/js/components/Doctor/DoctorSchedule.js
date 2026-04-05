import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import Breadcrumbs from '../Common/Breadcrumbs';
import { LoadingSpinner, Button, Alert } from '../Common';

const DOCTOR_SYNC_EVENT = 'doctor-appointments-updated';

function DoctorSchedule() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('appointments');
    const [schedules, setSchedules] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [editMode, setEditMode] = useState(null);
    const [selectedCalendarDate, setSelectedCalendarDate] = useState(new Date());
    const [selectedDateDetail, setSelectedDateDetail] = useState(new Date());
    const [hoveredDateCell, setHoveredDateCell] = useState(null);
    const isFetchingRef = useRef(false);
    const activeTabRef = useRef('appointments');
    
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

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    const getLocalDateKey = (date) => {
        if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const normalizeDateValue = (dateValue) => {
        if (!dateValue) return '';
        if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dateValue)) {
            return dateValue.slice(0, 10);
        }

        const parsedDate = new Date(dateValue);
        if (Number.isNaN(parsedDate.getTime())) return '';
        return getLocalDateKey(parsedDate);
    };

    const loadData = useCallback(async (withLoading = true, options = {}) => {
        if (isFetchingRef.current) {
            return;
        }

        const includeAppointments = options.includeAppointments ?? true;

        try {
            isFetchingRef.current = true;

            if (withLoading) {
                setLoading(true);
            }
            setError('');

            const requests = [api.get('/doctor-schedules')];

            if (includeAppointments) {
                requests.push(api.get('/doctor/appointments'));
            }

            const results = await Promise.allSettled(requests);
            const [schedulesResult, appointmentsResult] = results;

            let loadErrorMessage = '';

            if (schedulesResult.status === 'fulfilled') {
                setSchedules(schedulesResult.value?.data?.data || []);
            } else {
                setSchedules([]);
                loadErrorMessage = 'Failed to load schedules.';
                console.error('Failed to load schedules:', schedulesResult.reason);
            }

            if (includeAppointments && appointmentsResult) {
                if (appointmentsResult.status === 'fulfilled') {
                    setAppointments(appointmentsResult.value?.data?.data || []);
                } else {
                    setAppointments([]);
                    loadErrorMessage = loadErrorMessage
                        ? `${loadErrorMessage} Failed to load appointments.`
                        : 'Failed to load appointments.';
                    console.error('Failed to load appointments:', appointmentsResult.reason);
                }
            }

            if (loadErrorMessage) {
                setError(loadErrorMessage);
            }
        } catch (error) {
            console.error('Failed to load data:', error);
            setError('Failed to load schedules and appointments');
        } finally {
            if (withLoading) {
                setLoading(false);
            }
            isFetchingRef.current = false;
        }
    }, []);

    useEffect(() => {
        activeTabRef.current = activeTab;
    }, [activeTab]);

    useEffect(() => {
        loadData(true, { includeAppointments: activeTab === 'appointments' });
    }, [activeTab, loadData]);

    useEffect(() => {

        const refreshData = () => {
            const includeAppointments = activeTabRef.current === 'appointments';
            loadData(false, { includeAppointments });
        };

        const handleVisibilityChange = () => {
            if (!document.hidden) {
                refreshData();
            }
        };

        const intervalId = setInterval(() => {
            if (!document.hidden) {
                const includeAppointments = activeTabRef.current === 'appointments';
                loadData(false, { includeAppointments });
            }
        }, 30000);

        window.addEventListener('focus', refreshData);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener(DOCTOR_SYNC_EVENT, refreshData);

        return () => {
            clearInterval(intervalId);
            window.removeEventListener('focus', refreshData);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener(DOCTOR_SYNC_EVENT, refreshData);
        };
    }, [loadData]);

    const notifyDoctorSync = () => {
        window.dispatchEvent(new Event(DOCTOR_SYNC_EVENT));
    };

    // Calendar helpers
    const getCalendarDays = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();
        
        const days = [];
        for (let i = 0; i < startingDayOfWeek; i++) {
            days.push(null);
        }
        for (let i = 1; i <= daysInMonth; i++) {
            days.push(new Date(year, month, i));
        }
        return days;
    };

    const getAppointmentsForDate = (date) => {
        if (!date) return [];
        const dateStr = getLocalDateKey(date);
        return appointments.filter((apt) => normalizeDateValue(apt.appointment_date) === dateStr);
    };

    const getBusyHoursForDate = (date) => {
        const appts = getAppointmentsForDate(date);
        return appts.filter(apt => apt.status !== 'cancelled' && apt.status !== 'completed');
    };

    const formatTime = (timeStr) => {
        if (!timeStr) return '-';
        const normalized = timeStr.substring(0, 5);
        const [hourPart, minutePart] = normalized.split(':');
        const hour24 = Number(hourPart);
        if (Number.isNaN(hour24)) return normalized;

        const period = hour24 >= 12 ? 'PM' : 'AM';
        const hour12 = hour24 % 12 || 12;
        return `${hour12}:${minutePart} ${period}`;
    };

    const formatDate = (date) => {
        if (!date) return '';
        return getLocalDateKey(date);
    };

    const previousMonth = () => {
        setSelectedCalendarDate(new Date(selectedCalendarDate.getFullYear(), selectedCalendarDate.getMonth() - 1));
    };

    const nextMonth = () => {
        setSelectedCalendarDate(new Date(selectedCalendarDate.getFullYear(), selectedCalendarDate.getMonth() + 1));
    };

    const handleAppointmentStatusUpdate = async (appointmentId, status) => {
        try {
            await api.put(`/doctor/appointments/${appointmentId}/status`, { status });
            setSuccess('Appointment status updated!');
            await loadData(false, { includeAppointments: true });
            notifyDoctorSync();
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to update appointment');
        }
    };

    const handleRescheduleAppointment = async (appointment) => {
        const defaultDate = normalizeDateValue(appointment?.appointment_date) || getLocalDateKey(new Date());
        const defaultTime = (appointment?.appointment_time || '09:00:00').slice(0, 5);

        const newDate = window.prompt('Enter new date (YYYY-MM-DD)', defaultDate);
        if (!newDate) return;

        if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate)) {
            setError('Invalid date format. Use YYYY-MM-DD.');
            return;
        }

        const newTime = window.prompt('Enter new time (HH:MM)', defaultTime);
        if (!newTime) return;

        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(newTime)) {
            setError('Invalid time format. Use HH:MM (24-hour).');
            return;
        }

        try {
            await api.put(`/doctor/appointments/${appointment.id}/status`, {
                status: 'rescheduled',
                appointment_date: newDate,
                appointment_time: newTime,
                notes: 'Doctor rescheduled this appointment. Please check your updated schedule.',
            });
            setSuccess('Appointment rescheduled successfully!');
            await loadData(false, { includeAppointments: true });
            notifyDoctorSync();
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to reschedule appointment');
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
            await loadData(false, { includeAppointments: activeTab === 'appointments' });
            notifyDoctorSync();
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
            await loadData(false, { includeAppointments: activeTab === 'appointments' });
            notifyDoctorSync();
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

    const calendarDays = getCalendarDays(selectedCalendarDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayKey = getLocalDateKey(today);

    return (
        <div style={{ background: 'linear-gradient(130deg, #d9e0e8 0%, #c1ccd8 100%)', minHeight: '100vh', padding: '24px 16px' }}>
            <div style={{ maxWidth: '1360px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', gap: '12px', flexWrap: 'wrap' }}>
                    <div>
                        <Breadcrumbs
                            items={[
                                { label: 'Home', to: '/doctor/dashboard' },
                                { label: activeTab === 'appointments' ? 'Appointments Calendar' : 'Manage Schedules' },
                            ]}
                        />
                        <h1 style={{ color: '#1a202c', margin: 0, fontSize: '30px', fontWeight: '700', letterSpacing: '-0.01em' }}>Doctor Appointments & Schedule</h1>
                        <span className="care-theme-tag">Care Coordination</span>
                    </div>
                    <button
                        onClick={() => navigate('/doctor/dashboard')}
                        style={{
                            padding: '12px 24px',
                            backgroundColor: '#7aa2db',
                            color: 'white',
                            border: 'none',
                            borderRadius: '10px',
                            cursor: 'pointer',
                            fontWeight: '600',
                            transition: 'background-color 0.2s',
                            boxShadow: '0 4px 12px rgba(74, 116, 177, 0.18)'
                        }}
                    >
                        ← Back to Dashboard
                    </button>
                </div>

                {/* Alert Messages */}
                {error && <Alert variant="danger" closeable onClose={() => setError('')}>{error}</Alert>}

                {success && <Alert variant="success" closeable onClose={() => setSuccess('')}>{success}</Alert>}

                {/* Tab Navigation */}
                <div style={{
                    display: 'flex',
                    marginBottom: '0',
                    backgroundColor: 'rgba(255, 255, 255, 0.88)',
                    borderRadius: '12px 12px 0 0',
                    overflow: 'hidden',
                    border: '1px solid rgba(121, 136, 156, 0.24)',
                    borderBottom: 'none'
                }}>
                    {[
                        { id: 'appointments', label: 'Appointments Calendar' },
                        { id: 'schedules', label: 'Manage Schedules' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                flex: 1,
                                padding: '14px 20px',
                                border: 'none',
                                backgroundColor: activeTab === tab.id ? '#7aa2db' : 'transparent',
                                color: activeTab === tab.id ? 'white' : '#666',
                                cursor: 'pointer',
                                fontWeight: activeTab === tab.id ? '700' : '500',
                                fontSize: '14px',
                                letterSpacing: '0.01em',
                                transition: 'all 0.2s'
                            }}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.97)', borderRadius: '0 0 12px 12px', padding: '24px', marginBottom: '30px', border: '1px solid rgba(121, 136, 156, 0.24)', boxShadow: '0 12px 28px rgba(60, 85, 118, 0.08)' }}>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '40px', fontSize: '16px', color: '#666' }}>
                            Loading data...
                        </div>
                    ) : activeTab === 'appointments' ? (
                        // APPOINTMENTS TAB
                        <div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
                                {/* Calendar */}
                                <div>
                                    <div style={{
                                        backgroundColor: '#f7f9fc',
                                        borderRadius: '10px',
                                        padding: '20px',
                                        border: '1px solid #d9e2ee'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                            <button onClick={previousMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px' }}>←</button>
                                            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>
                                                {monthNames[selectedCalendarDate.getMonth()]} {selectedCalendarDate.getFullYear()}
                                            </h3>
                                            <button onClick={nextMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px' }}>→</button>
                                        </div>

                                        {/* Day headers */}
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '5px', marginBottom: '10px' }}>
                                            {dayNames.map(day => (
                                                <div key={day} style={{
                                                    textAlign: 'center',
                                                    fontWeight: '600',
                                                    fontSize: '12px',
                                                    color: '#666',
                                                    padding: '8px'
                                                }}>
                                                    {day.slice(0, 3)}
                                                </div>
                                            ))}
                                        </div>

                                        {/* Calendar days */}
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '6px' }}>
                                            {getCalendarDays(selectedCalendarDate).map((date, idx) => {
                                                const busyCount = date ? getBusyHoursForDate(date).length : 0;
                                                const busyAppointments = date ? getBusyHoursForDate(date) : [];
                                                const patientNames = busyAppointments.map(apt => apt.patient?.user?.name || 'Unknown').slice(0, 2);
                                                const isToday = date && getLocalDateKey(date) === todayKey;
                                                const isSelected = date && selectedDateDetail && getLocalDateKey(date) === getLocalDateKey(selectedDateDetail);
                                                const dateKey = date ? getLocalDateKey(date) : null;
                                                const isHovering = hoveredDateCell === dateKey && busyCount > 0;

                                                return (
                                                    <div
                                                        key={idx}
                                                        onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.click(); } }} onClick={() => date && setSelectedDateDetail(date)} role="button" tabIndex={0}
                                                        onMouseEnter={() => dateKey && setHoveredDateCell(dateKey)}
                                                        onMouseLeave={() => setHoveredDateCell(null)}
                                                        style={{
                                                            minHeight: '88px',
                                                            padding: '8px',
                                                            border: isSelected ? '2px solid #7aa2db' : isToday ? '2px solid #2c8a63' : '1px solid #ddd',
                                                            borderRadius: '8px',
                                                            backgroundColor: isSelected ? '#e1e8f7' : isHovering ? '#f0f4ff' : isToday ? '#d9f0e2' : date ? '#fff' : '#f5f5f5',
                                                            cursor: date ? 'pointer' : 'default',
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            justifyContent: 'space-between',
                                                            position: 'relative',
                                                            transition: 'all 0.2s',
                                                            boxShadow: isHovering ? '0 4px 12px rgba(122, 162, 219, 0.3)' : 'none',
                                                            opacity: date ? 1 : 0.55
                                                        }}
                                                    >
                                                        {date && (
                                                            <>
                                                                <span style={{ fontWeight: '600', fontSize: '14px', color: '#333' }}>
                                                                    {date.getDate()}
                                                                </span>
                                                                
                                                                {patientNames.length > 0 && (
                                                                    <div style={{
                                                                        fontSize: '11px',
                                                                        color: '#5f6d80',
                                                                        fontWeight: '500',
                                                                        lineHeight: '1.3',
                                                                        marginBottom: '4px'
                                                                    }}>
                                                                        {patientNames.map((name, i) => (
                                                                            <div key={i} style={{
                                                                                whiteSpace: 'nowrap',
                                                                                overflow: 'hidden',
                                                                                textOverflow: 'ellipsis',
                                                                                maxWidth: '100%'
                                                                            }}>
                                                                                • {name}
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                )}

                                                                {busyCount > 0 && (
                                                                    <span style={{
                                                                        fontSize: '10px',
                                                                        backgroundColor: '#7aa2db',
                                                                        color: 'white',
                                                                        padding: '2px 6px',
                                                                        borderRadius: '3px',
                                                                        fontWeight: '600',
                                                                        alignSelf: 'flex-end'
                                                                    }}>
                                                                        {busyCount} apt{busyCount > 1 ? 's' : ''}
                                                                    </span>
                                                                )}

                                                                {/* Hover Tooltip */}
                                                                {isHovering && busyCount > 0 && (
                                                                    <div style={{
                                                                        position: 'absolute',
                                                                        bottom: '-220px',
                                                                        left: '50%',
                                                                        transform: 'translateX(-50%)',
                                                                        backgroundColor: '#1a202c',
                                                                        color: 'white',
                                                                        padding: '12px 14px',
                                                                        borderRadius: '8px',
                                                                        fontSize: '12px',
                                                                        zIndex: 1000,
                                                                        boxShadow: '0 8px 20px rgba(0,0,0,0.3)',
                                                                        whiteSpace: 'nowrap',
                                                                        minWidth: '220px',
                                                                        maxWidth: '300px',
                                                                        width: 'max-content'
                                                                    }}>
                                                                        <div style={{ 
                                                                            fontWeight: 'bold', 
                                                                            marginBottom: '8px',
                                                                            borderBottom: '1px solid rgba(255,255,255,0.2)',
                                                                            paddingBottom: '6px'
                                                                        }}>
                                                                            {busyCount} Appointment{busyCount > 1 ? 's' : ''}
                                                                        </div>
                                                                        {busyAppointments.map((apt, i) => (
                                                                            <div key={i} style={{
                                                                                marginBottom: i < busyAppointments.length - 1 ? '8px' : '0',
                                                                                fontSize: '11px'
                                                                            }}>
                                                                                <div style={{ fontWeight: '600', color: '#7aa2db', marginBottom: '2px' }}>
                                                                                    {apt.patient?.user?.name || 'Unknown Patient'}
                                                                                </div>
                                                                                <div style={{ color: '#bbb' }}>
                                                                                    {formatTime(apt.appointment_time)} • {apt.reason || 'No reason'}
                                                                                </div>
                                                                                <div style={{ color: '#aaa', fontSize: '10px', marginTop: '2px' }}>
                                                                                    Status: <span style={{
                                                                                        backgroundColor: apt.status === 'pending' ? '#d97706' : apt.status === 'confirmed' ? '#059669' : '#6366f1',
                                                                                        padding: '1px 4px',
                                                                                        borderRadius: '2px'
                                                                                    }}>
                                                                                        {apt.status}
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                        {/* Arrow pointer */}
                                                                        <div style={{
                                                                            position: 'absolute',
                                                                            top: '-6px',
                                                                            left: '50%',
                                                                            transform: 'translateX(-50%)',
                                                                            width: '0',
                                                                            height: '0',
                                                                            borderLeft: '6px solid transparent',
                                                                            borderRight: '6px solid transparent',
                                                                            borderBottom: '6px solid #1a202c'
                                                                        }} />
                                                                    </div>
                                                                )}
                                                            </>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        <div style={{ marginTop: '20px', fontSize: '12px', color: '#666' }}>
                                            <div style={{ marginBottom: '8px' }}>
                                                <span style={{
                                                    display: 'inline-block',
                                                    width: '12px',
                                                    height: '12px',
                                                    backgroundColor: '#2c8a63',
                                                    borderRadius: '2px',
                                                    marginRight: '6px'
                                                }} />
                                                Today
                                            </div>
                                            <div>
                                                <span style={{
                                                    display: 'inline-block',
                                                    width: '12px',
                                                    height: '12px',
                                                    backgroundColor: '#7aa2db',
                                                    borderRadius: '2px',
                                                    marginRight: '6px'
                                                }} />
                                                Selected
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Appointments for selected date */}
                                <div>
                                    {selectedDateDetail ? (
                                        <div>
                                            <h3 style={{ margin: '0 0 16px', fontSize: '20px', fontWeight: '700', color: '#1a202c', letterSpacing: '-0.01em' }}>
                                                {selectedDateDetail.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                                            </h3>

                                            {(() => {
                                                const appts = getAppointmentsForDate(selectedDateDetail);
                                                const busy = getBusyHoursForDate(selectedDateDetail);
                                                const completed = appts.filter(a => a.status === 'completed');

                                                return (
                                                    <div>
                                                        {/* Summary */}
                                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '22px' }}>
                                                            <div style={{
                                                                backgroundColor: '#f0f4ff',
                                                                padding: '15px',
                                                                borderRadius: '10px',
                                                                borderLeft: '4px solid #7aa2db'
                                                            }}>
                                                                <div style={{ fontSize: '11px', color: '#5f6d80', fontWeight: '700', marginBottom: '4px', letterSpacing: '0.08em' }}>OCCUPIED SLOTS</div>
                                                                <div style={{ fontSize: '24px', fontWeight: '700', color: '#7aa2db' }}>{busy.length}</div>
                                                            </div>
                                                            <div style={{
                                                                backgroundColor: '#f0fdf4',
                                                                padding: '15px',
                                                                borderRadius: '10px',
                                                                borderLeft: '4px solid #2c8a63'
                                                            }}>
                                                                <div style={{ fontSize: '11px', color: '#5f6d80', fontWeight: '700', marginBottom: '4px', letterSpacing: '0.08em' }}>COMPLETED</div>
                                                                <div style={{ fontSize: '24px', fontWeight: '700', color: '#2c8a63' }}>{completed.length}</div>
                                                            </div>
                                                        </div>

                                                        {/* Busy/Occupied appointments */}
                                                        <div style={{ marginBottom: '25px' }}>
                                                            <h4 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: '600', color: '#1a202c' }}>Occupied Times</h4>
                                                            {busy.length === 0 ? (
                                                                <div style={{
                                                                    padding: '15px',
                                                                    backgroundColor: '#f5f5f5',
                                                                    borderRadius: '6px',
                                                                    color: '#999',
                                                                    textAlign: 'center',
                                                                    fontSize: '13px'
                                                                }}>
                                                                    No appointments scheduled for this date
                                                                </div>
                                                            ) : (
                                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                                                    {busy.map(apt => (
                                                                        <div key={apt.id} style={{
                                                                            padding: '12px',
                                                                            border: '1px solid #dfe5ec',
                                                                            borderRadius: '8px',
                                                                            backgroundColor: '#fafbfd'
                                                                        }}>
                                                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                                                                                <div>
                                                                                    <div style={{ fontWeight: '600', color: '#333', fontSize: '13px' }}>
                                                                                        {apt.patient?.user?.name || 'Unknown Patient'}
                                                                                    </div>
                                                                                    <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                                                                                        {formatTime(apt.appointment_time)} ({apt.appointment_duration || 90} min)
                                                                                    </div>
                                                                                </div>
                                                                                <span style={{
                                                                                    fontSize: '11px',
                                                                                    padding: '4px 10px',
                                                                                    borderRadius: '4px',
                                                                                    backgroundColor: apt.status === 'pending' ? '#f9e9c5' : apt.status === 'confirmed' ? '#d9f0e2' : '#e1e8f7',
                                                                                    color: apt.status === 'pending' ? '#b97a18' : apt.status === 'confirmed' ? '#2c8a63' : '#4d6ea1',
                                                                                    fontWeight: '600'
                                                                                }}>
                                                                                    {apt.status}
                                                                                </span>
                                                                            </div>
                                                                            {apt.reason && (
                                                                                <div style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>
                                                                                    <strong>Reason:</strong> {apt.reason}
                                                                                </div>
                                                                            )}
                                                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                                                {(apt.status === 'pending' || apt.status === 'confirmed' || apt.status === 'rescheduled') && (
                                                                                    <button
                                                                                        onClick={() => handleRescheduleAppointment(apt)}
                                                                                        style={{
                                                                                            padding: '6px 12px',
                                                                                            backgroundColor: '#d9f0e2',
                                                                                            color: '#2c8a63',
                                                                                            border: '1px solid #b8e0ca',
                                                                                            borderRadius: '4px',
                                                                                            cursor: 'pointer',
                                                                                            fontSize: '11px',
                                                                                            fontWeight: '600'
                                                                                        }}
                                                                                    >
                                                                                        Reschedule
                                                                                    </button>
                                                                                )}

                                                                                {apt.status === 'pending' && (
                                                                                    <>
                                                                                        <button
                                                                                            onClick={() => handleAppointmentStatusUpdate(apt.id, 'confirmed')}
                                                                                            style={{
                                                                                                padding: '6px 12px',
                                                                                                backgroundColor: '#7aa2db',
                                                                                                color: 'white',
                                                                                                border: 'none',
                                                                                                borderRadius: '4px',
                                                                                                cursor: 'pointer',
                                                                                                fontSize: '11px',
                                                                                                fontWeight: '600'
                                                                                            }}
                                                                                        >
                                                                                            Confirm
                                                                                        </button>
                                                                                        <button
                                                                                            onClick={() => handleAppointmentStatusUpdate(apt.id, 'cancelled')}
                                                                                            style={{
                                                                                                padding: '6px 12px',
                                                                                                backgroundColor: '#c45145',
                                                                                                color: 'white',
                                                                                                border: 'none',
                                                                                                borderRadius: '4px',
                                                                                                cursor: 'pointer',
                                                                                                fontSize: '11px',
                                                                                                fontWeight: '600'
                                                                                            }}
                                                                                        >
                                                                                            Cancel
                                                                                        </button>
                                                                                    </>
                                                                                )}
                                                                                {apt.status === 'confirmed' && (
                                                                                    <button
                                                                                        onClick={() => handleAppointmentStatusUpdate(apt.id, 'completed')}
                                                                                        style={{
                                                                                            padding: '6px 12px',
                                                                                            backgroundColor: '#7aa2db',
                                                                                            color: 'white',
                                                                                            border: 'none',
                                                                                            borderRadius: '4px',
                                                                                            cursor: 'pointer',
                                                                                            fontSize: '11px',
                                                                                            fontWeight: '600'
                                                                                        }}
                                                                                    >
                                                                                        Mark Complete
                                                                                    </button>
                                                                                )}
                                                                                {apt.status !== 'pending' && apt.status !== 'confirmed' && (
                                                                                    <span style={{ fontSize: '12px', color: '#999' }}>No actions</span>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Completed appointments */}
                                                        {completed.length > 0 && (
                                                            <div>
                                                                <h4 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: '600', color: '#1a202c' }}>Completed</h4>
                                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                                    {completed.map(apt => (
                                                                        <div key={apt.id} style={{
                                                                            padding: '10px',
                                                                            backgroundColor: '#f0fdf4',
                                                                            borderRadius: '6px',
                                                                            fontSize: '12px',
                                                                            color: '#666',
                                                                            borderLeft: '3px solid #2c8a63'
                                                                        }}>
                                                                            {apt.patient?.user?.name || 'Unknown Patient'} at {formatTime(apt.appointment_time)}
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    ) : (
                                        <div style={{
                                            padding: '40px',
                                            textAlign: 'center',
                                            color: '#999',
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: '8px'
                                        }}>
                                            <div style={{ fontSize: '16px' }}>Select a date from the calendar to view appointments</div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        // SCHEDULES TAB
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
                            {/* Schedule Form */}
                            <div style={{
                                backgroundColor: '#f7f9fc',
                                padding: '25px',
                                borderRadius: '10px',
                                border: '1px solid #d9e2ee'
                            }}>
                                <h3 style={{ margin: '0 0 20px', fontSize: '16px', fontWeight: '600' }}>
                                    {editMode ? 'Edit Schedule' : 'Add New Schedule'}
                                </h3>
                                <form onSubmit={handleSubmit}>
                                    <div style={{ marginBottom: '20px' }}>
                                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '13px', color: '#333' }}>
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
                                                border: '1px solid #cfd8e3',
                                                borderRadius: '6px',
                                                fontSize: '14px',
                                                fontFamily: 'inherit'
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
                                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '13px', color: '#333' }}>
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
                                                border: '1px solid #cfd8e3',
                                                borderRadius: '6px',
                                                fontSize: '14px',
                                                fontFamily: 'inherit'
                                            }}
                                        />
                                    </div>

                                    <div style={{ marginBottom: '20px' }}>
                                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '13px', color: '#333' }}>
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
                                                border: '1px solid #cfd8e3',
                                                borderRadius: '6px',
                                                fontSize: '14px',
                                                fontFamily: 'inherit'
                                            }}
                                        />
                                    </div>

                                    <div style={{ marginBottom: '20px' }}>
                                        <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', fontSize: '14px' }}>
                                            <input
                                                type="checkbox"
                                                name="is_available"
                                                checked={formData.is_available}
                                                onChange={handleChange}
                                                style={{ marginRight: '8px', width: '16px', height: '16px', cursor: 'pointer' }}
                                            />
                                            Available for appointments
                                        </label>
                                    </div>

                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            style={{
                                                flex: 1,
                                                padding: '12px',
                                                backgroundColor: submitting ? '#ccc' : '#7aa2db',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '6px',
                                                fontSize: '14px',
                                                fontWeight: '600',
                                                cursor: submitting ? 'not-allowed' : 'pointer',
                                                transition: 'background-color 0.2s'
                                            }}
                                        >
                                            {submitting ? 'Saving...' : editMode ? 'Update Schedule' : 'Add Schedule'}
                                        </button>
                                        {editMode && (
                                            <button
                                                type="button"
                                                onClick={resetForm}
                                                style={{
                                                    padding: '12px 20px',
                                                    backgroundColor: '#e0e0e0',
                                                    color: '#333',
                                                    border: 'none',
                                                    borderRadius: '6px',
                                                    cursor: 'pointer',
                                                    fontWeight: '600'
                                                }}
                                            >
                                                Cancel
                                            </button>
                                        )}
                                    </div>
                                </form>
                            </div>

                            {/* Schedules List */}
                            <div>
                                <h3 style={{ margin: '0 0 20px', fontSize: '16px', fontWeight: '600' }}>Your Weekly Schedules</h3>
                                {schedules.length === 0 ? (
                                    <div style={{
                                        padding: '30px',
                                        backgroundColor: '#f5f5f5',
                                        borderRadius: '8px',
                                        textAlign: 'center',
                                        color: '#999'
                                    }}>
                                        No schedules set yet. Create your first one!
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        {schedules.map(schedule => (
                                            <div key={schedule.id} style={{
                                                padding: '15px',
                                                border: '1px solid #d6dee9',
                                                borderRadius: '8px',
                                                backgroundColor: schedule.is_available ? '#f9fafb' : '#f5f5f5',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center'
                                            }}>
                                                <div>
                                                    <p style={{ margin: '0 0 6px', fontWeight: '600', fontSize: '14px', textTransform: 'capitalize', color: '#1a202c' }}>
                                                        {schedule.day_of_week}
                                                    </p>
                                                    <p style={{ margin: '0 0 6px', fontSize: '13px', color: '#666' }}>
                                                        {formatTime(schedule.start_time)} - {formatTime(schedule.end_time)}
                                                    </p>
                                                    <span style={{
                                                        fontSize: '11px',
                                                        padding: '4px 8px',
                                                        borderRadius: '3px',
                                                        backgroundColor: schedule.is_available ? '#d9f0e2' : '#f4d2cf',
                                                        color: schedule.is_available ? '#2c8a63' : '#c45145',
                                                        fontWeight: '600'
                                                    }}>
                                                        {schedule.is_available ? '✓ Available' : '✗ Unavailable'}
                                                    </span>
                                                </div>
                                                <div style={{ display: 'flex', gap: '6px' }}>
                                                    <button
                                                        onClick={() => handleEdit(schedule)}
                                                        style={{
                                                            padding: '6px 12px',
                                                            backgroundColor: '#7aa2db',
                                                            color: 'white',
                                                            border: 'none',
                                                            borderRadius: '4px',
                                                            cursor: 'pointer',
                                                            fontSize: '12px',
                                                            fontWeight: '600'
                                                        }}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(schedule.id)}
                                                        style={{
                                                            padding: '6px 12px',
                                                            backgroundColor: '#c45145',
                                                            color: 'white',
                                                            border: 'none',
                                                            borderRadius: '4px',
                                                            cursor: 'pointer',
                                                            fontSize: '12px',
                                                            fontWeight: '600'
                                                        }}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default DoctorSchedule;
