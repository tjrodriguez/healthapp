import React from 'react';
import Card from './Card';
import Badge from './Badge';
import Button from './Button';

/**
 * DoctorCard Component
 * Displays doctor profile information in a card format
 *
 * @component
 * @example
 * <DoctorCard
 *   doctor={doctorData}
 *   onBook={handleBook}
 *   showActions
 * />
 *
 * @param {Object} props
 * @param {Object} props.doctor - Doctor data object
 * @param {String} props.doctor.id - Doctor ID
 * @param {String} props.doctor.name - Doctor name
 * @param {String} props.doctor.specialization - Specialization
 * @param {String} props.doctor.experience - Years of experience
 * @param {String} props.doctor.qualification - Qualification/degree
 * @param {String} props.doctor.availability - Availability status
 * @param {Array} props.doctor.languages - Languages spoken
 * @param {Number} props.doctor.rating - Rating (0-5)
 * @param {Number} props.doctor.reviewCount - Number of reviews
 * @param {String} props.doctor.image - Profile image URL
 * @param {Boolean} props.showActions - Show action buttons
 * @param {Function} props.onBook - Book appointment handler
 * @param {Function} props.onView - View profile handler
 * @param {String} props.className - Additional CSS classes
 */
function DoctorCard({
    doctor,
    showActions = true,
    onBook,
    onView,
    className = '',
}) {
    const getAvailabilityVariant = (availability) => {
        return availability === 'available' ? 'success' : 'warning';
    };

    return (
        <Card
            variant="default"
            className={`care-doctor-card ${className}`.trim()}
            interactive
        >
            <div className="care-doctor-card__profile">
                {doctor.image && (
                    <img
                        src={doctor.image}
                        alt={doctor.name}
                        className="care-doctor-card__image"
                    />
                )}
                <div className="care-doctor-card__header">
                    <h3 className="care-doctor-card__name">{doctor.name}</h3>
                    <p className="care-doctor-card__specialization">
                        {doctor.specialization}
                    </p>
                    {doctor.experience && (
                        <p className="care-doctor-card__experience">
                            {doctor.experience} years experience
                        </p>
                    )}
                </div>
            </div>

            {doctor.rating && (
                <div className="care-doctor-card__rating">
                    <span className="care-doctor-card__stars" aria-label={`${doctor.rating} out of 5 stars`}>
                        {'★'.repeat(Math.round(doctor.rating))}
                    </span>
                    <span className="care-doctor-card__rating-value">
                        {doctor.rating}{doctor.reviewCount && ` (${doctor.reviewCount} reviews)`}
                    </span>
                </div>
            )}

            <div className="care-doctor-card__details">
                {doctor.qualification && (
                    <p><strong>Qualification:</strong> {doctor.qualification}</p>
                )}
                {doctor.languages && doctor.languages.length > 0 && (
                    <p><strong>Languages:</strong> {doctor.languages.join(', ')}</p>
                )}
            </div>

            {doctor.availability && (
                <div className="care-doctor-card__availability">
                    <Badge variant={getAvailabilityVariant(doctor.availability)}>
                        {doctor.availability}
                    </Badge>
                </div>
            )}

            {showActions && (
                <div className="care-doctor-card__actions">
                    {onView && (
                        <Button
                            variant="ghost"
                            size="sm"
                            fullWidth
                            onClick={() => onView(doctor.id)}
                        >
                            View Profile
                        </Button>
                    )}
                    {onBook && (
                        <Button
                            variant="primary"
                            size="sm"
                            fullWidth
                            onClick={() => onBook(doctor.id)}
                        >
                            Book Appointment
                        </Button>
                    )}
                </div>
            )}
        </Card>
    );
}

export default DoctorCard;
