import React from 'react';

/**
 * LoadingSpinner Component
 * Loading indicator for async operations
 *
 * @component
 * @example
 * <LoadingSpinner size="lg" message="Loading appointments..." />
 *
 * @param {Object} props
 * @param {String} props.size - 'sm', 'md', 'lg'
 * @param {String} props.message - Optional message below spinner
 * @param {String} props.variant - 'pulse' or 'spin'
 * @param {String} props.className - Additional CSS classes
 * @param {Boolean} props.fullscreen - Show as fullscreen overlay
 */
function LoadingSpinner({
    size = 'md',
    message,
    variant = 'spin',
    className = '',
    fullscreen = false,
}) {
    const spinnerClasses = [
        'care-spinner',
        `care-spinner--${size}`,
        `care-spinner--${variant}`,
        fullscreen && 'care-spinner--fullscreen',
        className
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className={spinnerClasses} role="status" aria-live="polite">
            <div className="care-spinner__circle"></div>
            {message && (
                <p className="care-spinner__message">{message}</p>
            )}
            <span className="sr-only">Loading</span>
        </div>
    );
}

export default LoadingSpinner;
