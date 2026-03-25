import React from 'react';

/**
 * Card Component
 * A flexible, reusable card container with multiple variants
 *
 * @component
 * @example
 * <Card title="Appointment Details" variant="elevated">
 *   <p>Your appointment content here</p>
 * </Card>
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Card content
 * @param {String} props.title - Optional card title
 * @param {String} props.subtitle - Optional subtitle
 * @param {String} props.variant - 'default', 'elevated', 'outlined', 'success', 'warning', 'danger'
 * @param {String} props.className - Additional CSS classes
 * @param {React.ReactNode} props.header - Custom header content (overrides title/subtitle)
 * @param {React.ReactNode} props.footer - Footer content
 * @param {Boolean} props.interactive - Enable hover effects
 * @param {Boolean} props.compact - Use reduced padding
 */
function Card({
    children,
    title,
    subtitle,
    variant = 'default',
    className = '',
    header,
    footer,
    interactive = false,
    compact = false
}) {
    const cardClasses = [
        'care-card',
        `care-card--${variant}`,
        interactive && 'care-card--interactive',
        compact && 'care-card--compact',
        className
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className={cardClasses}>
            {(header || title) && (
                <div className="care-card__header">
                    {header || (
                        <div>
                            {title && <h3 className="care-card__title">{title}</h3>}
                            {subtitle && <p className="care-card__subtitle">{subtitle}</p>}
                        </div>
                    )}
                </div>
            )}

            <div className="care-card__content">
                {children}
            </div>

            {footer && (
                <div className="care-card__footer">
                    {footer}
                </div>
            )}
        </div>
    );
}

export default Card;
