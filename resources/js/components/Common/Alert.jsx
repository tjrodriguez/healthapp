import React, { useState } from 'react';

/**
 * Alert Component
 * Display important messages to users with different severity levels
 *
 * @component
 * @example
 * <Alert variant="success" title="Success">
 *   Your appointment has been booked successfully!
 * </Alert>
 *
 * @param {Object} props
 * @param {String} props.variant - 'info', 'success', 'warning', 'danger'
 * @param {String} props.title - Optional alert title
 * @param {React.ReactNode} props.children - Alert message/content
 * @param {Boolean} props.closeable - Show close button
 * @param {Function} props.onClose - Close handler
 * @param {String} props.className - Additional CSS classes
 * @param {Boolean} props.icon - Show variant icon
 * @param {String} props.role - Accessibility role (alert, status, etc)
 */
function Alert({
    variant = 'info',
    title,
    children,
    closeable = false,
    onClose,
    className = '',
    icon = true,
    role = 'alert',
}) {
    const [isVisible, setIsVisible] = useState(true);

    const handleClose = () => {
        setIsVisible(false);
        onClose?.();
    };

    if (!isVisible) {
        return null;
    }

    const alertClasses = [
        'care-alert',
        `care-alert--${variant}`,
        className
    ]
        .filter(Boolean)
        .join(' ');

    const iconMap = {
        info: 'ℹ',
        success: '✓',
        warning: '⚠',
        danger: '✕'
    };

    return (
        <div className={alertClasses} role={role}>
            <div className="care-alert__container">
                {icon && (
                    <div className="care-alert__icon" aria-hidden="true">
                        {iconMap[variant]}
                    </div>
                )}

                <div className="care-alert__content">
                    {title && <h4 className="care-alert__title">{title}</h4>}
                    <p className="care-alert__message">{children}</p>
                </div>

                {closeable && (
                    <button
                        className="care-alert__close"
                        onClick={handleClose}
                        aria-label="Close alert"
                        type="button"
                    >
                        ✕
                    </button>
                )}
            </div>
        </div>
    );
}

export default Alert;
