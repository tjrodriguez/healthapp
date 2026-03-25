import React from 'react';

/**
 * FormField Component
 * Wrapper for form inputs with label, error handling, and validation states
 *
 * @component
 * @example
 * <FormField
 *   label="Email Address"
 *   type="email"
 *   placeholder="user@example.com"
 *   error={errors.email}
 *   value={formData.email}
 *   onChange={handleChange}
 *   required
 * />
 *
 * @param {Object} props
 * @param {String} props.label - Field label
 * @param {String} props.type - Input type (text, email, password, etc)
 * @param {String} props.placeholder - Placeholder text
 * @param {String} props.value - Current value
 * @param {String} props.name - Input name
 * @param {Function} props.onChange - Change handler
 * @param {Function} props.onBlur - Blur handler
 * @param {String} props.error - Error message
 * @param {String} props.hint - Helper text
 * @param {Boolean} props.required - Required field indicator
 * @param {Boolean} props.disabled - Disable field
 * @param {String} props.className - Additional CSS classes
 * @param {String} props.size - 'sm', 'md', 'lg'
 * @param {String} props.icon - Icon element
 * @param {String} props.iconPosition - 'left' or 'right'
 */
function FormField({
    label,
    type = 'text',
    placeholder,
    value,
    name,
    onChange,
    onBlur,
    error,
    hint,
    required = false,
    disabled = false,
    className = '',
    size = 'md',
    icon,
    iconPosition = 'left',
    ...rest
}) {
    const fieldClasses = [
        'care-form-field',
        error && 'care-form-field--error',
        disabled && 'care-form-field--disabled',
        `care-form-field--${size}`,
        className
    ]
        .filter(Boolean)
        .join(' ');

    const inputClasses = [
        'care-form-field__input',
        icon && `care-form-field__input--has-icon-${iconPosition}`
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className={fieldClasses}>
            {label && (
                <label htmlFor={name} className="care-form-field__label">
                    {label}
                    {required && <span className="care-form-field__required" title="This field is required">*</span>}
                </label>
            )}

            <div className="care-form-field__wrapper">
                {icon && iconPosition === 'left' && (
                    <span className="care-form-field__icon care-form-field__icon--left">
                        {icon}
                    </span>
                )}

                <input
                    id={name}
                    type={type}
                    name={name}
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    placeholder={placeholder}
                    disabled={disabled}
                    className={inputClasses}
                    aria-invalid={!!error}
                    aria-describedby={error || hint ? `${name}-help` : undefined}
                    required={required}
                    {...rest}
                />

                {icon && iconPosition === 'right' && (
                    <span className="care-form-field__icon care-form-field__icon--right">
                        {icon}
                    </span>
                )}
            </div>

            {(error || hint) && (
                <span
                    id={`${name}-help`}
                    className={error ? 'care-form-field__error' : 'care-form-field__hint'}
                >
                    {error || hint}
                </span>
            )}
        </div>
    );
}

export default FormField;
