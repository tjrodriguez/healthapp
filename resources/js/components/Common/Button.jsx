import React from 'react';

/**
 * Button Component
 * Primary interactive component for user actions
 *
 * @component
 * @example
 * <Button variant="primary" size="lg" onClick={handleClick}>
 *   Book Appointment
 * </Button>
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Button text/content
 * @param {String} props.variant - 'primary', 'secondary', 'success', 'danger', 'warning', 'ghost'
 * @param {String} props.size - 'sm', 'md', 'lg'
 * @param {Boolean} props.fullWidth - Stretch to container width
 * @param {Boolean} props.disabled - Disable button
 * @param {Boolean} props.loading - Show loading state
 * @param {String} props.className - Additional CSS classes
 * @param {Function} props.onClick - Click handler
 * @param {String} props.href - If present, renders as link
 * @param {String} props.type - HTML button type (button, submit, reset)
 * @param {String} props.icon - Icon class or component
 * @param {String} props.iconPosition - 'left' or 'right'
 * @param {String} props.ariaLabel - Accessibility label
 */
const Button = React.forwardRef(({
    children,
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    disabled = false,
    loading = false,
    className = '',
    onClick,
    href,
    type = 'button',
    icon,
    iconPosition = 'left',
    ariaLabel,
    ...rest
}, ref) => {
    const buttonClasses = [
        'care-button',
        `care-button--${variant}`,
        `care-button--${size}`,
        fullWidth && 'care-button--full-width',
        loading && 'care-button--loading',
        className
    ]
        .filter(Boolean)
        .join(' ');

    const buttonContent = (
        <>
            {icon && iconPosition === 'left' && <span className="care-button__icon care-button__icon--left">{icon}</span>}
            {children && <span className="care-button__text">{children}</span>}
            {icon && iconPosition === 'right' && <span className="care-button__icon care-button__icon--right">{icon}</span>}
            {loading && <span className="care-button__spinner" aria-hidden="true"></span>}
        </>
    );

    if (href) {
        return (
            <a
                ref={ref}
                href={href}
                className={buttonClasses}
                aria-label={ariaLabel}
                {...rest}
            >
                {buttonContent}
            </a>
        );
    }

    return (
        <button
            ref={ref}
            type={type}
            className={buttonClasses}
            disabled={disabled || loading}
            onClick={onClick}
            aria-label={ariaLabel}
            aria-busy={loading}
            {...rest}
        >
            {buttonContent}
        </button>
    );
});

Button.displayName = 'Button';

export default Button;
