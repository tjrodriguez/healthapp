import React, { useEffect } from 'react';

/**
 * Modal Component
 * Dialog with customizable header, content, and footer actions
 *
 * @component
 * @example
 * <Modal
 *   isOpen={isOpen}
 *   title="Confirm Cancellation"
 *   onClose={handleClose}
 *   footer={<Button onClick={handleConfirm}>Confirm</Button>}
 * >
 *   Are you sure you want to cancel?
 * </Modal>
 *
 * @param {Object} props
 * @param {Boolean} props.isOpen - Whether modal is visible
 * @param {Function} props.onClose - Close handler
 * @param {String} props.title - Modal title
 * @param {React.ReactNode} props.children - Modal content
 * @param {React.ReactNode} props.footer - Footer content/actions
 * @param {String} props.size - 'sm', 'md', 'lg', 'xl'
 * @param {Boolean} props.closeable - Show close button
 * @param {Boolean} props.backdrop - Show backdrop
 * @param {Boolean} props.closeOnBackdropClick - Close when clicking backdrop
 * @param {String} props.className - Additional CSS classes
 */
function Modal({
    isOpen,
    onClose,
    title,
    children,
    footer,
    size = 'md',
    closeable = true,
    backdrop = true,
    closeOnBackdropClick = true,
    className = '',
}) {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            return () => {
                document.body.style.overflow = 'unset';
            };
        }
    }, [isOpen]);

    if (!isOpen) {
        return null;
    }

    const handleBackdropClick = (e) => {
        if (closeOnBackdropClick && e.target === e.currentTarget) {
            onClose();
        }
    };

    const modalClasses = [
        'care-modal__overlay',
        className
    ]
        .filter(Boolean)
        .join(' ');

    const dialogClasses = [
        'care-modal',
        `care-modal--${size}`
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <>
            {backdrop && (
                <div
                    className={modalClasses}
                    onClick={handleBackdropClick}
                    role="presentation"
                />
            )}

            <dialog
                className={dialogClasses}
                open={isOpen}
                aria-modal={true}
                aria-labelledby={title ? 'modal-title' : undefined}
            >
                {(title || closeable) && (
                    <div className="care-modal__header">
                        {title && (
                            <h2 id="modal-title" className="care-modal__title">
                                {title}
                            </h2>
                        )}
                        {closeable && (
                            <button
                                type="button"
                                className="care-modal__close"
                                onClick={onClose}
                                aria-label="Close modal"
                            >
                                ✕
                            </button>
                        )}
                    </div>
                )}

                <div className="care-modal__content">
                    {children}
                </div>

                {footer && (
                    <div className="care-modal__footer">
                        {footer}
                    </div>
                )}
            </dialog>
        </>
    );
}

export default Modal;
