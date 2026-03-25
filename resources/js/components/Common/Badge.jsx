import React from 'react';

/**
 * Badge Component
 * Small, inline component for status, labels, and categories
 *
 * @component
 * @example
 * <Badge variant="success">Confirmed</Badge>
 * <Badge variant="warning" size="lg">Pending</Badge>
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Badge content
 * @param {String} props.variant - 'default', 'success', 'pending', 'danger', 'warning', 'info', 'primary', 'secondary'
 * @param {String} props.size - 'sm', 'md', 'lg'
 * @param {String} props.shape - 'rounded', 'pill'
 * @param {String} props.className - Additional CSS classes
 * @param {String} props.icon - Icon element
 * @param {String} props.ariaLabel - Accessibility label
 */
function Badge({
    children,
    variant = 'default',
    size = 'md',
    shape = 'rounded',
    className = '',
    icon,
    ariaLabel,
}) {
    const badgeClasses = [
        'care-badge',
        `care-badge--${variant}`,
        `care-badge--${size}`,
        `care-badge--${shape}`,
        className
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <span
            className={badgeClasses}
            role="status"
            aria-label={ariaLabel}
        >
            {icon && <span className="care-badge__icon">{icon}</span>}
            <span className="care-badge__text">{children}</span>
        </span>
    );
}

export default Badge;
