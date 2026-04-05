import React from 'react';
import { Alert, Badge, Button } from '../../Common';

function PatientBookingTab({
    editingBookingId,
    resetBookingForm,
    bookingError,
    setBookingError,
    bookingSuccess,
    setBookingSuccess,
    handleBookingSubmit,
    bookingForm,
    handleBookingSpecializationChange,
    handleBookingFieldChange,
    specializations,
    doctors,
    availableBookingWeekdayNames,
    bookingSlotsLoading,
    bookingAvailableSlots,
    isCalendarSlotLocked,
    formatTime12Hour,
    handleUnlockSlotSelection,
    bookingSubmitting,
    bookingMonthLabel,
    setBookingCalendarMonth,
    handleBookingDateSelect,
    todayDateKey,
    bookingCalendarDays,
    availableAppointmentCountByDate,
    calendarAvailabilityLoading,
    availableAppointmentsOnSelectedBookingDate,
    handleAvailableSlotClick,
    handleRefreshBookingSlots,
    handleRefreshCalendarAvailability,
    appointments,
    formatDate,
    handleEditBooking,
    handleCancelAppointment,
}) {
    const isBookingReady = Boolean(bookingForm.doctor_id && bookingForm.appointment_date && bookingForm.appointment_time && bookingForm.reason.trim());

    return (
        <div className="patient-booking-tab patient-dashboard__booking-grid">
            <section className="patient-dashboard__content-card">
                <div className="patient-dashboard__content-header">
                    <h3>{editingBookingId ? 'Modify Booking' : 'New Booking'}</h3>
                    {editingBookingId && (
                        <Button type="button" variant="secondary" onClick={resetBookingForm}>
                            Cancel Edit
                        </Button>
                    )}
                </div>

                <div className="patient-dashboard__booking-summary" role="status" aria-live="polite">
                    <div className="patient-dashboard__booking-summary-item">
                        <span className="patient-dashboard__booking-summary-label">Doctor</span>
                        <strong>{doctors.find((doctor) => `${doctor.id}` === bookingForm.doctor_id)?.user?.name || 'Not selected'}</strong>
                    </div>
                    <div className="patient-dashboard__booking-summary-item">
                        <span className="patient-dashboard__booking-summary-label">Date</span>
                        <strong>{bookingForm.appointment_date || 'Not selected'}</strong>
                    </div>
                    <div className="patient-dashboard__booking-summary-item">
                        <span className="patient-dashboard__booking-summary-label">Time</span>
                        <strong>{bookingForm.appointment_time ? formatTime12Hour(bookingForm.appointment_time) : 'Not selected'}</strong>
                    </div>
                    <div className="patient-dashboard__booking-summary-item">
                        <span className="patient-dashboard__booking-summary-label">Status</span>
                        {isBookingReady ? <Badge variant="success">Ready to submit</Badge> : <Badge variant="warning">Complete all fields</Badge>}
                    </div>
                </div>

                {bookingError && <Alert variant="danger" closeable onClose={() => setBookingError('')}>{bookingError}</Alert>}
                {bookingSuccess && <Alert variant="success" closeable onClose={() => setBookingSuccess('')}>{bookingSuccess}</Alert>}
                {(bookingSlotsLoading || calendarAvailabilityLoading) && (
                    <Alert variant="info">
                        {bookingSlotsLoading ? 'Loading available time slots...' : 'Refreshing calendar availability...'}
                    </Alert>
                )}

                <form className="patient-dashboard__booking-form" onSubmit={handleBookingSubmit}>
                    <label>Specialization</label>
                    <select
                        value={bookingForm.specialization_id}
                        onChange={(e) => handleBookingSpecializationChange(e.target.value)}
                        disabled={!!editingBookingId}
                        required
                    >
                        <option value="">Select Specialization</option>
                        {specializations.map((specialization) => (
                            <option key={specialization.id} value={specialization.id}>{specialization.name}</option>
                        ))}
                    </select>

                    <label>Doctor</label>
                    <select
                        value={bookingForm.doctor_id}
                        onChange={(e) => handleBookingFieldChange('doctor_id', e.target.value)}
                        disabled={!bookingForm.specialization_id || !!editingBookingId}
                        required
                    >
                        <option value="">Select Doctor</option>
                        {doctors.map((doctor) => (
                            <option key={doctor.id} value={doctor.id}>
                                Dr. {doctor.user?.name} - {doctor.specialization?.name}
                            </option>
                        ))}
                    </select>
                    {!!bookingForm.doctor_id && availableBookingWeekdayNames.length > 0 && (
                        <p className="patient-dashboard__form-hint">Available weekdays: {availableBookingWeekdayNames.join(', ')}</p>
                    )}
                    {!!bookingForm.doctor_id && availableBookingWeekdayNames.length === 0 && (
                        <p className="patient-dashboard__form-hint">This doctor has no active weekly schedule configured.</p>
                    )}
                    <p className="patient-dashboard__form-hint">Select the appointment date from the calendar panel.</p>
                    <p className="patient-dashboard__form-hint">Submitting this form creates a pending appointment request for doctor approval.</p>
                    <p className="patient-dashboard__form-hint">Specialization selection also filters available appointments shown in the calendar.</p>

                    <label>Selected Date</label>
                    <input
                        type="text"
                        value={bookingForm.appointment_date || 'Choose a date from calendar'}
                        disabled
                        readOnly
                    />

                    <label>Time</label>
                    <select
                        value={bookingForm.appointment_time}
                        onChange={(e) => handleBookingFieldChange('appointment_time', e.target.value)}
                        disabled={!bookingForm.doctor_id || !bookingForm.appointment_date || bookingSlotsLoading || bookingAvailableSlots.length === 0 || isCalendarSlotLocked}
                        required
                    >
                        <option value="">{bookingSlotsLoading ? 'Loading available slots...' : 'Select 1 Hour 30 Minutes Time Slot'}</option>
                        {bookingAvailableSlots.map((slot) => (
                            <option key={slot} value={slot}>{formatTime12Hour(slot)}</option>
                        ))}
                    </select>
                    {isCalendarSlotLocked && !!bookingForm.appointment_time && (
                        <p className="patient-dashboard__form-hint">
                            Selected from calendar: {formatTime12Hour(bookingForm.appointment_time)}{' '}
                            <button
                                type="button"
                                className="patient-dashboard__btn-view"
                                onClick={handleUnlockSlotSelection}
                            >
                                Change slot
                            </button>
                        </p>
                    )}
                    {!!bookingForm.doctor_id && !!bookingForm.appointment_date && !bookingSlotsLoading && bookingAvailableSlots.length === 0 && (
                        <p className="patient-dashboard__form-hint">No available slots for selected date.</p>
                    )}

                    {!!bookingForm.doctor_id && !!bookingForm.appointment_date && (
                        <div className="patient-dashboard__booking-actions-inline">
                            <Button type="button" variant="ghost" size="sm" onClick={handleRefreshBookingSlots}>Refresh Slots</Button>
                        </div>
                    )}

                    <label>Reason</label>
                    <textarea
                        rows="3"
                        value={bookingForm.reason}
                        onChange={(e) => handleBookingFieldChange('reason', e.target.value)}
                        required
                    />

                    <Button
                        type="submit"
                        variant="primary"
                        loading={bookingSubmitting}
                        disabled={bookingSubmitting || !isBookingReady}
                        fullWidth
                    >
                        {bookingSubmitting ? 'Saving...' : (editingBookingId ? 'Update Request' : 'Request Appointment')}
                    </Button>
                </form>
            </section>

            <section className="patient-dashboard__upcoming-card">
                <div className="patient-dashboard__calendar-header">
                    <h3>{bookingMonthLabel}</h3>
                    <div className="patient-dashboard__calendar-nav">
                        <button
                            type="button"
                            className="patient-dashboard__calendar-nav-btn"
                            onClick={() => setBookingCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))}
                        >
                            ‹
                        </button>
                        <button
                            type="button"
                            className="patient-dashboard__calendar-nav-btn"
                            onClick={() => {
                                const now = new Date();
                                setBookingCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                                handleBookingDateSelect(todayDateKey);
                            }}
                        >
                            Today
                        </button>
                        <button
                            type="button"
                            className="patient-dashboard__calendar-nav-btn"
                            onClick={handleRefreshCalendarAvailability}
                        >
                            Refresh
                        </button>
                        <button
                            type="button"
                            className="patient-dashboard__calendar-nav-btn"
                            onClick={() => setBookingCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))}
                        >
                            ›
                        </button>
                    </div>
                </div>

                <div className="patient-dashboard__calendar-legend" aria-label="Calendar slot legend">
                    <span className="patient-dashboard__calendar-legend-item patient-dashboard__calendar-legend-item--available">Available</span>
                    <span className="patient-dashboard__calendar-legend-item patient-dashboard__calendar-legend-item--booked">Has Slots</span>
                    <span className="patient-dashboard__calendar-legend-item patient-dashboard__calendar-legend-item--selected">Selected</span>
                </div>

                <div className="patient-dashboard__calendar-weekdays">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                        <div key={day} className="patient-dashboard__calendar-weekday">{day}</div>
                    ))}
                </div>

                <div className="patient-dashboard__calendar-grid">
                    {bookingCalendarDays.map((day) => {
                        const count = availableAppointmentCountByDate[day.key] || 0;
                        const isSelected = bookingForm.appointment_date === day.key;
                        const isDisabled = day.isPast;
                        const availabilityClass = count > 0
                            ? 'patient-dashboard__calendar-day--booked'
                            : 'patient-dashboard__calendar-day--available';
                        return (
                            <button
                                type="button"
                                key={day.key}
                                disabled={isDisabled}
                                onClick={() => handleBookingDateSelect(day.key)}
                                className={`patient-dashboard__calendar-day ${availabilityClass} ${!day.inCurrentMonth ? 'patient-dashboard__calendar-day--outside' : ''} ${isSelected ? 'patient-dashboard__calendar-day--selected' : ''} ${isDisabled ? 'patient-dashboard__calendar-day--disabled' : ''}`}
                            >
                                <span className="patient-dashboard__calendar-day-number">{day.date.getDate()}</span>
                                {count > 0 && <span className="patient-dashboard__calendar-day-count">{count}</span>}
                            </button>
                        );
                    })}
                </div>

                <div className="patient-dashboard__calendar-selected-list">
                    <h4>{bookingForm.appointment_date ? `Available Appointments on ${bookingForm.appointment_date}` : 'Select a date'}</h4>
                    {calendarAvailabilityLoading && (
                        <p className="patient-dashboard__empty-note">Loading available appointments...</p>
                    )}
                    {!bookingForm.appointment_date ? (
                        <p className="patient-dashboard__empty-note">Choose a calendar day to view available appointments.</p>
                    ) : availableAppointmentsOnSelectedBookingDate.length === 0 ? (
                        <p className="patient-dashboard__empty-note">No available appointments on this date.</p>
                    ) : (
                        <ul className="patient-dashboard__upcoming-list">
                            {availableAppointmentsOnSelectedBookingDate.map((appointment, index) => {
                                const isSelectedSlot = bookingForm.appointment_date
                                    && bookingForm.doctor_id === `${appointment.doctorId}`
                                    && bookingForm.appointment_time === appointment.time;

                                return (
                                    <li key={`available-${appointment.doctorId}-${appointment.time}-${index}`}>
                                        <button
                                            type="button"
                                            className={`patient-dashboard__upcoming-item ${isSelectedSlot ? 'patient-dashboard__upcoming-item--selected' : 'patient-dashboard__upcoming-item--available'}`}
                                            onClick={() => handleAvailableSlotClick(appointment)}
                                        >
                                            <div>
                                                <div className="patient-dashboard__upcoming-time">{formatTime12Hour(appointment.time)}</div>
                                                <div className="patient-dashboard__upcoming-doctor">Dr. {appointment.doctorName} • {appointment.specializationName}</div>
                                            </div>
                                            {isSelectedSlot
                                                ? (<Badge variant="info">Selected</Badge>)
                                                : (<Badge variant="success">Available</Badge>)}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            </section>

            <section className="patient-dashboard__content-card patient-dashboard__booking-list-card">
                <div className="patient-dashboard__content-header">
                    <h3>Manage Bookings</h3>
                </div>
                <div className="patient-dashboard__table-container">
                    <table className="patient-dashboard__table">
                        <thead>
                            <tr>
                                <th>Doctor</th>
                                <th>Date</th>
                                <th>Time</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {appointments.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="patient-dashboard__empty-row">No bookings found</td>
                                </tr>
                            ) : (
                                appointments.map((appointment) => (
                                    <tr key={`manage-${appointment.id}`}>
                                        <td>Dr. {appointment.doctor?.user?.name || '-'}</td>
                                        <td>{formatDate(appointment.appointment_date)}</td>
                                        <td>{formatTime12Hour(appointment.appointment_time)}</td>
                                        <td>
                                            <span className={`patient-dashboard__status-badge--${appointment.status}`}>
                                                {appointment.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="patient-dashboard__booking-actions">
                                                {(appointment.status === 'pending' || appointment.status === 'confirmed' || appointment.status === 'rescheduled') && (
                                                    <button
                                                        type="button"
                                                        className="patient-dashboard__btn-view"
                                                        onClick={() => handleEditBooking(appointment)}
                                                    >
                                                        Modify
                                                    </button>
                                                )}
                                                {(appointment.status === 'pending' || appointment.status === 'confirmed' || appointment.status === 'rescheduled') && (
                                                    <button
                                                        type="button"
                                                        className="patient-dashboard__btn-cancel"
                                                        onClick={() => handleCancelAppointment(appointment.id)}
                                                    >
                                                        Delete
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}

export default React.memo(PatientBookingTab);
