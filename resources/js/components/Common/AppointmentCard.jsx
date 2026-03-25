import React from 'react';
import Card from './Card';
import Badge from './Badge';
import Button from './Button';

/**
 * AppointmentCard Component
 * Healthcare-specific card for displaying appointment information
 *
 * @component
 * @example
 * <AppointmentCard
 *   appointment={appointmentData}
 *   onCancel={handleCancel}
 *   onReschedule={handleReschedule}
 * />
 *
 * @param {Object} props
 * @param {Object} props.appointment - Appointment data object
 * @param {String} props.appointment.id - Appointment ID
 * @param {String} props.appointment.date - Appointment date
 * @param {String} props.appointment.time - Appointment time
 * @param {String} props.appointment.status - 'pending', 'confirmed', 'completed', 'cancelled'
 * @param {String} props.appointment.doctorName - Doctor name
 * @param {String} props.appointment.specialization - Medical specialization
 * @param {String} props.appointment.reason - Appointment reason
 * @param {String} props.appointment.location - Appointment location
 * @param {String} props.variant - 'default', 'upcoming', 'past'
 * @param {Function} props.onCancel - Cancel appointment handler
 * @param {Function} props.onReschedule - Reschedule handler
 * @param {Function} props.onDetails - View details handler
 * @param {Boolean} props.showActions - Show action buttons
 * @param {String} props.className - Additional CSS classes
 */
function AppointmentCard({
    appointment,
    variant = 'default',
    onCancel,
    onReschedule,
    onDetails,
    showActions = true,
    className = '',
}) {
    const getStatusVariant = (status) => {
        const statusMap = {
            'pending': 'warning',
            'confirmed': 'success',
            'completed': 'info',
            'cancelled': 'danger'
        };
        return statusMap[status] || 'default';
    };

    const canReschedule = appointment.status === 'confirmed' || appointment.status === 'pending';
    const canCancel = appointment.status === 'confirmed' || appointment.status === 'pending';

    return (
        <Card
            variant={variant === 'upcoming' ? 'elevated' : 'default'}
            className={`care-appointment-card ${className}`.trim()}
            compact
        >
            <div className="care-appointment-card__header">
                <div className="care-appointment-card__info">
                    <h3 className="care-appointment-card__doctor">
                        {appointment.doctorName}
                    </h3>
                    <p className="care-appointment-card__specialization">
                        {appointment.specialization}
                    </p>
                </div>
                <Badge variant={getStatusVariant(appointment.status)}>
                    {appointment.status}
                </Badge>
            </div>

            <div className="care-appointment-card__details">
                <div className="care-appointment-card__slot">
                    <span className="care-appointment-card__label">Date & Time:</span>
                    <span className="care-appointment-card__value">
                        {appointment.date} at {appointment.time}
                    </span>
                </div>

                {appointment.reason && (
                    <div className="care-appointment-card__slot">
                        <span className="care-appointment-card__label">Reason:</span>
                        <span className="care-appointment-card__value">
                            {appointment.reason}
                        </span>
                    </div>
                )}

                {appointment.location && (
                    <div className="care-appointment-card__slot">
                        <span className="care-appointment-card__label">Location:</span>
                        <span className="care-appointment-card__value">
                            {appointment.location}
                        </span>
                    </div>
                )}
            </div>

            {showActions && (
                <div className="care-appointment-card__actions">
                    {onDetails && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onDetails(appointment.id)}
                        >
                            View Details
                        </Button>
                    )}
                    {onReschedule && canReschedule && (
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => onReschedule(appointment.id)}
                        >
                            Reschedule
                        </Button>
                    )}
                    {onCancel && canCancel && (
                        <Button
                            variant="danger"
                            size="sm"
                            onClick={() => onCancel(appointment.id)}
                        >
                            Cancel
                        </Button>
                    )}
                </div>
            )}
        </Card>
    );
}

export default AppointmentCard;
