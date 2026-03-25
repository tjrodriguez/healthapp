import React, { useState } from 'react';
import {
    Card,
    Button,
    Badge,
    Alert,
    FormField,
    Modal,
    LoadingSpinner,
    Tabs,
    AppointmentCard,
    DoctorCard
} from '@/components/Common';

/**
 * ComponentShowcase
 * Comprehensive demonstration of all Healthcare UI Components
 *
 * This component showcases all available components with various states and configurations.
 * Use this as a reference when implementing your features.
 *
 * @component
 * @example
 * <ComponentShowcase />
 */
function ComponentShowcase() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        phone: '',
        reason: ''
    });
    const [errors, setErrors] = useState({});

    const handleFormChange = (field) => (e) => {
        setFormData(prev => ({
            ...prev,
            [field]: e.target.value
        }));
        if (errors[field]) {
            setErrors(prev => ({
                ...prev,
                [field]: ''
            }));
        }
    };

    const handleLoadingDemo = () => {
        setIsLoading(true);
        setTimeout(() => setIsLoading(false), 2000);
    };

    const mockAppointment = {
        id: '1',
        date: '2024-03-15',
        time: '2:00 PM',
        status: 'confirmed',
        doctorName: 'Dr. Sarah Johnson',
        specialization: 'Cardiology',
        reason: 'Regular Checkup',
        location: 'Room 304'
    };

    const mockDoctor = {
        id: '1',
        name: 'Dr. Sarah Johnson',
        specialization: 'Cardiology',
        experience: '10',
        qualification: 'MD, Board Certified',
        languages: ['English', 'Spanish'],
        rating: 4.8,
        reviewCount: 127,
        availability: 'available'
    };

    return (
        <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
            <h1>Healthcare UI Component Library Showcase</h1>

            {/* Alerts Section */}
            <section style={{ marginBottom: '60px' }}>
                <h2>Alerts</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <Alert variant="info" title="Information">
                        This is an informational message. Use this to provide helpful context.
                    </Alert>
                    <Alert variant="success" title="Success" closeable>
                        Your appointment has been booked successfully!
                    </Alert>
                    <Alert variant="warning" title="Warning">
                        Please review your information before confirming.
                    </Alert>
                    <Alert variant="danger" title="Error" closeable>
                        An error occurred. Please try again later.
                    </Alert>
                </div>
            </section>

            {/* Buttons Section */}
            <section style={{ marginBottom: '60px' }}>
                <h2>Buttons</h2>
                <Card title="Button Variants">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
                        <Button variant="primary">Primary</Button>
                        <Button variant="secondary">Secondary</Button>
                        <Button variant="success">Success</Button>
                        <Button variant="danger">Danger</Button>
                        <Button variant="warning">Warning</Button>
                        <Button variant="ghost">Ghost</Button>
                    </div>
                    <h4>Sizes</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
                        <Button size="sm">Small</Button>
                        <Button size="md">Medium</Button>
                        <Button size="lg">Large</Button>
                    </div>
                    <h4>States</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                        <Button disabled>Disabled</Button>
                        <Button loading={isLoading}>
                            {isLoading ? 'Loading...' : 'Click to Load'}
                        </Button>
                        <Button fullWidth style={{ maxWidth: '300px' }}>Full Width</Button>
                    </div>
                </Card>
            </section>

            {/* Badges Section */}
            <section style={{ marginBottom: '60px' }}>
                <h2>Badges</h2>
                <Card title="Badge Variants">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
                        <Badge variant="default">Default</Badge>
                        <Badge variant="primary">Primary</Badge>
                        <Badge variant="success">Success</Badge>
                        <Badge variant="pending">Pending</Badge>
                        <Badge variant="confirmed">Confirmed</Badge>
                        <Badge variant="danger">Danger</Badge>
                        <Badge variant="warning">Warning</Badge>
                    </div>
                    <h4>Shapes & Sizes</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                        <Badge shape="rounded" size="sm">Small Rounded</Badge>
                        <Badge shape="pill" size="md">Medium Pill</Badge>
                        <Badge shape="rounded" size="lg">Large Rounded</Badge>
                    </div>
                </Card>
            </section>

            {/* Cards Section */}
            <section style={{ marginBottom: '60px' }}>
                <h2>Cards</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                    <Card title="Default Card" subtitle="Standard card variant">
                        This is a default card with title and subtitle.
                    </Card>
                    <Card title="Elevated Card" variant="elevated">
                        This card has an elevated shadow effect.
                    </Card>
                    <Card title="Success Card" variant="success">
                        This card indicates a successful state.
                    </Card>
                    <Card title="Warning Card" variant="warning">
                        This card indicates a warning state.
                    </Card>
                </div>
            </section>

            {/* Form Fields Section */}
            <section style={{ marginBottom: '60px' }}>
                <h2>Form Fields</h2>
                <Card title="Form Example">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <FormField
                            label="Email Address"
                            type="email"
                            name="email"
                            placeholder="your.email@example.com"
                            value={formData.email}
                            onChange={handleFormChange('email')}
                            error={errors.email}
                            required
                        />
                        <FormField
                            label="Phone Number"
                            type="tel"
                            name="phone"
                            placeholder="(555) 123-4567"
                            value={formData.phone}
                            onChange={handleFormChange('phone')}
                            hint="Include country code for international numbers"
                        />
                        <FormField
                            label="Appointment Reason"
                            type="text"
                            name="reason"
                            placeholder="e.g., Regular Checkup"
                            value={formData.reason}
                            onChange={handleFormChange('reason')}
                        />
                        <Button variant="primary" type="submit">
                            Submit
                        </Button>
                    </div>
                </Card>
            </section>

            {/* Modal Section */}
            <section style={{ marginBottom: '60px' }}>
                <h2>Modal</h2>
                <Card title="Modal Dialog">
                    <Button variant="primary" onClick={() => setIsModalOpen(true)}>
                        Open Modal
                    </Button>
                </Card>
                <Modal
                    isOpen={isModalOpen}
                    title="Confirm Action"
                    onClose={() => setIsModalOpen(false)}
                    footer={
                        <>
                            <Button onClick={() => setIsModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button variant="primary" onClick={() => setIsModalOpen(false)}>
                                Confirm
                            </Button>
                        </>
                    }
                >
                    <p>Are you sure you want to proceed with this action?</p>
                    <p>This action cannot be undone.</p>
                </Modal>
            </section>

            {/* Loading Spinner Section */}
            <section style={{ marginBottom: '60px' }}>
                <h2>Loading Spinner</h2>
                <div style={{ display: 'flex', gap: '40px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <Card title="Small Spinner" style={{ flex: '1', minWidth: '200px' }}>
                        <LoadingSpinner size="sm" message="Loading..." />
                    </Card>
                    <Card title="Medium Spinner" style={{ flex: '1', minWidth: '200px' }}>
                        <LoadingSpinner size="md" message="Please wait..." />
                    </Card>
                    <Card title="Large Spinner" style={{ flex: '1', minWidth: '200px' }}>
                        <LoadingSpinner size="lg" message="Loading appointments..." />
                    </Card>
                </div>
            </section>

            {/* Tabs Section */}
            <section style={{ marginBottom: '60px' }}>
                <h2>Tabs</h2>
                <Tabs activeTab="appointments">
                    <Tabs.Tab label="Your Appointments" id="appointments">
                        <Card>
                            <p>Your upcoming appointments would appear here.</p>
                            <AppointmentCard
                                appointment={mockAppointment}
                                onCancel={() => console.log('Cancel')}
                                onDetails={() => console.log('Details')}
                            />
                        </Card>
                    </Tabs.Tab>
                    <Tabs.Tab label="Medical Providers" id="providers">
                        <Card>
                            <p>Browse available doctors:</p>
                            <DoctorCard
                                doctor={mockDoctor}
                                onBook={() => console.log('Book')}
                            />
                        </Card>
                    </Tabs.Tab>
                    <Tabs.Tab label="Settings" id="settings">
                        <Card>
                            <p>User preferences and account settings would go here.</p>
                        </Card>
                    </Tabs.Tab>
                </Tabs>
            </section>

            {/* Healthcare Components Section */}
            <section style={{ marginBottom: '60px' }}>
                <h2>Healthcare-Specific Components</h2>

                <h3>Appointment Card</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                    <AppointmentCard
                        appointment={mockAppointment}
                        onCancel={() => alert('Cancelled')}
                        onReschedule={() => alert('Reschedule')}
                        onDetails={() => alert('View Details')}
                    />
                    <AppointmentCard
                        appointment={{
                            ...mockAppointment,
                            status: 'pending'
                        }}
                    />
                </div>

                <h3>Doctor Card</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' }}>
                    <DoctorCard
                        doctor={mockDoctor}
                        onBook={() => alert('Booking')}
                        onView={() => alert('Viewing profile')}
                    />
                    <DoctorCard
                        doctor={{
                            ...mockDoctor,
                            name: 'Dr. Michael Chen',
                            specialization: 'Neurology',
                            rating: 4.9,
                            experience: '15'
                        }}
                        onBook={() => alert('Booking')}
                    />
                </div>
            </section>

            {/* Usage Guidelines */}
            <section style={{ marginBottom: '60px' }}>
                <h2>Usage Guidelines</h2>
                <Card>
                    <h3>Best Practices</h3>
                    <ul>
                        <li><strong>Consistency:</strong> Always use components from this library for visual consistency</li>
                        <li><strong>Variants:</strong> Choose appropriate variants based on context and intent</li>
                        <li><strong>States:</strong> Show loading, error, and disabled states appropriately</li>
                        <li><strong>Accessibility:</strong> Always include proper labels and ARIA attributes</li>
                        <li><strong>Responsiveness:</strong> Components are mobile-first and responsive</li>
                        <li><strong>Performance:</strong> Components are optimized with React hooks and memoization</li>
                    </ul>

                    <h3>Component Files</h3>
                    <ul>
                        <li>JavaScript: `resources/js/components/Common/`</li>
                        <li>Styles: `resources/sass/components/`</li>
                        <li>Exports: `resources/js/components/Common/index.js`</li>
                    </ul>

                    <h3>Importing Components</h3>
                    <pre style={{
                        backgroundColor: '#f5f5f5',
                        padding: '16px',
                        borderRadius: '8px',
                        overflow: 'auto'
                    }}>
{`// Named imports
import { Card, Button, Badge } from '@/components/Common';

// Or individual imports
import Card from '@/components/Common/Card';
import Button from '@/components/Common/Button';`}
                    </pre>
                </Card>
            </section>
        </div>
    );
}

export default ComponentShowcase;
