# Quick Start: Healthcare UI Component Library

This guide focuses on using the shared UI components inside the current Healthcare Appointment Management app.

## App Bootstrap (Project-Level)

If the project is not running yet:

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan db:seed
php artisan serve
npm run dev
```

Open:
- App: `http://localhost:8000`
- API: `http://localhost:8000/api`

## Current Frontend Structure

- `resources/js/components/Common/` — shared UI components
- `resources/js/components/Patient/`, `Doctor/`, `Admin/` — role-based features
- `resources/js/components/*/tabs/` — modular dashboard tab components
- `resources/sass/components/` — component and tab styles

## Installation

All components are already installed in your project. No additional installation needed!

## 1. Import Components

```jsx
// Option A: Import multiple components
import { Card, Button, Badge } from '@/components/Common';

// Option B: Import single component
import Button from '@/components/Common/Button';

// Option C: Import all components
import * as Components from '@/components/Common';
```

## 2. Basic Usage

### Button
```jsx
import { Button } from '@/components/Common';

export default function BookAppointment() {
    const handleClick = () => alert('Booked!');
    
    return (
        <Button 
            variant="primary" 
            size="lg"
            onClick={handleClick}
        >
            Book Appointment
        </Button>
    );
}
```

### Card
```jsx
import { Card } from '@/components/Common';

export default function AppointmentInfo() {
    return (
        <Card 
            title="Your Appointment" 
            subtitle="March 15, 2024"
            variant="elevated"
        >
            <p>Dr. Sarah Johnson - Cardiology</p>
            <p>Time: 2:00 PM</p>
        </Card>
    );
}
```

### Badge
```jsx
import { Badge } from '@/components/Common';

export default function Status() {
    return (
        <Badge variant="success" shape="pill">
            Confirmed
        </Badge>
    );
}
```

### FormField
```jsx
import { FormField, Button } from '@/components/Common';
import { useState } from 'react';

export default function AppointmentForm() {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!email) {
            setError('Email is required');
            return;
        }
        // Submit form
    };

    return (
        <form onSubmit={handleSubmit}>
            <FormField
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={error}
                required
            />
            <Button type="submit">Submit</Button>
        </form>
    );
}
```

### AppointmentCard
```jsx
import { AppointmentCard } from '@/components/Common';

export default function AppointmentList() {
    const appointment = {
        id: '1',
        date: '2024-03-15',
        time: '2:00 PM',
        status: 'confirmed',
        doctorName: 'Dr. Sarah Johnson',
        specialization: 'Cardiology',
        reason: 'Regular Checkup',
        location: 'Room 304'
    };

    return (
        <AppointmentCard
            appointment={appointment}
            onCancel={() => console.log('Cancel')}
            onReschedule={() => console.log('Reschedule')}
            onDetails={() => console.log('View details')}
        />
    );
}
```

### DoctorCard
```jsx
import { DoctorCard } from '@/components/Common';

export default function DoctorList() {
    const doctor = {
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
        <DoctorCard
            doctor={doctor}
            onBook={() => console.log('Book')}
            onView={() => console.log('View profile')}
        />
    );
}
```

## 3. Common Patterns

### Loading State
```jsx
import { Button, LoadingSpinner } from '@/components/Common';
import { useState } from 'react';

export default function BookButton() {
    const [loading, setLoading] = useState(false);

    const handleBook = async () => {
        setLoading(true);
        await api.bookAppointment();
        setLoading(false);
    };

    return (
        <>
            <Button 
                loading={loading}
                onClick={handleBook}
            >
                Book Now
            </Button>
            
            {loading && <LoadingSpinner message="Booking..." />}
        </>
    );
}
```

### Error Handling
```jsx
import { Alert, FormField, Button } from '@/components/Common';
import { useState } from 'react';

export default function Form() {
    const [error, setError] = useState('');
    const [fieldError, setFieldError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        // If error, show alert
        if (error) return;
    };

    return (
        <form onSubmit={handleSubmit}>
            {error && (
                <Alert variant="danger" closeable onClose={() => setError('')}>
                    {error}
                </Alert>
            )}
            
            <FormField
                label="Email"
                error={fieldError}
                onChange={() => setFieldError('')}
            />
            
            <Button type="submit">Submit</Button>
        </form>
    );
}
```

### Modal Dialog
```jsx
import { Modal, Button } from '@/components/Common';
import { useState } from 'react';

export default function CancelAppointment() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <Button variant="danger" onClick={() => setIsOpen(true)}>
                Cancel Appointment
            </Button>

            <Modal
                isOpen={isOpen}
                title="Confirm Cancellation"
                onClose={() => setIsOpen(false)}
                footer={
                    <>
                        <Button onClick={() => setIsOpen(false)}>
                            No, Keep It
                        </Button>
                        <Button 
                            variant="danger"
                            onClick={() => {
                                // Handle cancellation
                                setIsOpen(false);
                            }}
                        >
                            Yes, Cancel
                        </Button>
                    </>
                }
            >
                <p>Are you sure? This cannot be undone.</p>
            </Modal>
        </>
    );
}
```

### Tabs for Organization
```jsx
import { Tabs, AppointmentCard } from '@/components/Common';

export default function AppointmentTabs() {
    return (
        <Tabs activeTab="upcoming">
            <Tabs.Tab label="Upcoming" id="upcoming">
                <AppointmentCard appointment={upcoming} />
            </Tabs.Tab>
            <Tabs.Tab label="Past" id="past">
                <AppointmentCard appointment={past} />
            </Tabs.Tab>
        </Tabs>
    );
}
```

## 4. Styling Your Components

### CSS Classes
All components use BEM (Block Element Modifier) naming:

```scss
.care-button              // Component block
.care-button--primary    // Variant modifier
.care-button--lg         // Size modifier
.care-button__icon      // Element
.care-button__spinner   // Sub-element
```

### Using Design System Variables

In your SCSS:
```scss
// Import variables (already imported globally)
@import '~@/sass/variables';

.my-component {
    color: $primary-color;        // #007bff
    padding: $spacing-lg;         // 20px
    font-size: $font-size-base;   // 16px
    border-radius: $border-radius-md; // 8px
    box-shadow: $shadow;
    transition: background-color $transition;
}
```

## 5. File Structure Reference

```
resources/
├── js/
│   └── components/
│       └── Common/
│           ├── index.js              ← Exports
│           ├── Card.jsx
│           ├── Button.jsx
│           ├── Badge.jsx
│           ├── Alert.jsx
│           ├── FormField.jsx
│           ├── Modal.jsx
│           ├── LoadingSpinner.jsx
│           ├── Tabs.jsx
│           ├── AppointmentCard.jsx
│           ├── DoctorCard.jsx
│           └── Breadcrumbs.js
└── sass/
    ├── components/
    │   ├── _card.scss
    │   ├── _button.scss
    │   ├── _badge.scss
    │   ├── _alert.scss
    │   ├── _form-field.scss
    │   ├── _modal.scss
    │   ├── _loading-spinner.scss
    │   ├── _tabs.scss
    │   ├── _appointment-card.scss
    │   └── _doctor-card.scss
    ├── _variables.scss
    └── _mixins.scss
```

## 6. Component Props Quick Reference

### Button
```jsx
<Button
    variant="primary|secondary|success|danger|warning|ghost"
    size="sm|md|lg"
    fullWidth      // boolean
    disabled       // boolean
    loading        // boolean
    onClick        // function
/>
```

### Card
```jsx
<Card
    title="string"
    subtitle="string"
    variant="default|elevated|outlined|success|warning|danger"
    interactive    // boolean
    compact        // boolean
/>
```

### Badge
```jsx
<Badge
    variant="default|primary|success|pending|confirmed|danger|warning|info"
    size="sm|md|lg"
    shape="rounded|pill"
    icon={ReactNode}
/>
```

### FormField
```jsx
<FormField
    label="string"
    type="text|email|password|tel"
    name="string"
    value="string"
    onChange={function}
    error="string"
    hint="string"
    required       // boolean
    disabled       // boolean
/>
```

## 7. Helpful Tips

### ✓ Do's
- ✓ Use components from this library
- ✓ Use SCSS variables for colors/spacing
- ✓ Use the `variant` prop for context (danger for destructive)
- ✓ Show loading states with `loading` prop
- ✓ Use status badges for appointment state
- ✓ Test accessibility with axe DevTools
- ✓ Always include labels on form fields

### ✗ Don'ts
- ✗ Don't hardcode colors
- ✗ Don't create similar-looking custom components
- ✗ Don't forget loading states for async actions
- ✗ Don't use buttons instead of links
- ✗ Don't skip form field labels (for accessibility)
- ✗ Don't mutate component props
- ✗ Don't forget to close modals on success

## 8. Documentation Resources

- **Main Guide**: [COMPONENT_LIBRARY.md](./COMPONENT_LIBRARY.md)
- **Extension Guide**: [COMPONENT_EXTENSION_GUIDE.md](./COMPONENT_EXTENSION_GUIDE.md)
- **Design System**: [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)
- **Component Showcase**: View in development with `import ComponentShowcase from '@/components/ComponentShowcase'`

## 9. Troubleshooting

### Components not styling correctly?
- Check that SCSS files are imported in `app.scss`
- Verify webpack is configured to compile SCSS
- Clear browser cache and rebuild

### Import errors?
- Make sure you're importing from `@/components/Common`
- Check file exists in `resources/js/components/Common/`
- Verify alias `@` is configured in webpack

### Props not working?
- Check component documentation
- Inspect React DevTools to see prop values
- Review example usage in COMPONENT_LIBRARY.md

## 10. Next Steps

1. Review [COMPONENT_LIBRARY.md](./COMPONENT_LIBRARY.md) for detailed documentation
2. Check [ComponentShowcase.jsx](./resources/js/components/ComponentShowcase.jsx) for examples
3. Start building with components in your features
4. Update [COMPONENT_LIBRARY.md](./COMPONENT_LIBRARY.md) when adding new components

---

**Need help?** Check the examples in ComponentShowcase.jsx or read COMPONENT_LIBRARY.md for detailed usage patterns!
