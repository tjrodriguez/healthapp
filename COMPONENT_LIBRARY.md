# Healthcare UI Component Library

Comprehensive collection of reusable React components built with healthcare-specific needs in mind.

## Core Components

### Card
Flexible container component with support for headers, content, footers, and multiple visual variants.

**Usage:**
```jsx
import { Card } from '@/components/Common';

<Card title="Patient Information" variant="elevated">
  <p>Your appointment details here</p>
  <p>Additional information</p>
</Card>
```

**Props:**
- `title` (string): Card title
- `subtitle` (string): Optional subtitle
- `variant` ('default' | 'elevated' | 'outlined' | 'success' | 'warning' | 'danger')
- `children` (ReactNode): Card content
- `header` (ReactNode): Custom header (overrides title/subtitle)
- `footer` (ReactNode): Footer content
- `interactive` (boolean): Enable hover effects
- `compact` (boolean): Use reduced padding

---

### Button
Interactive element with multiple variants, sizes, and states including loading.

**Usage:**
```jsx
import { Button } from '@/components/Common';

<Button 
  variant="primary" 
  size="lg" 
  onClick={handleBook}
  loading={isLoading}
>
  Book Appointment
</Button>
```

**Props:**
- `variant` ('primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'ghost')
- `size` ('sm' | 'md' | 'lg')
- `disabled` (boolean)
- `loading` (boolean)
- `fullWidth` (boolean)
- `icon` (ReactNode): Icon element
- `iconPosition` ('left' | 'right')
- `onClick` (function)

---

### Badge
Small inline component for status labels, categories, and indicators.

**Usage:**
```jsx
import { Badge } from '@/components/Common';

<Badge variant="success">Confirmed</Badge>
<Badge variant="warning" size="lg">Pending</Badge>
```

**Props:**
- `variant` ('default' | 'primary' | 'secondary' | 'success' | 'pending' | 'confirmed' | 'completed' | 'danger' | 'warning' | 'info')
- `size` ('sm' | 'md' | 'lg')
- `shape` ('rounded' | 'pill')
- `icon` (ReactNode)

---

### Alert
Display important messages with different severity levels and types.

**Usage:**
```jsx
import { Alert } from '@/components/Common';

<Alert 
  variant="success" 
  title="Success"
  closeable
  onClose={handleClose}
>
  Your appointment has been booked successfully!
</Alert>
```

**Props:**
- `variant` ('info' | 'success' | 'warning' | 'danger')
- `title` (string)
- `children` (ReactNode): Alert message
- `closeable` (boolean)
- `icon` (boolean): Show variant icon
- `onClose` (function)

---

### FormField
Input wrapper with label, validation, error handling, and helper text.

**Usage:**
```jsx
import { FormField } from '@/components/Common';

<FormField
  label="Email Address"
  type="email"
  name="email"
  value={email}
  onChange={handleChange}
  error={emailError}
  required
/>
```

**Props:**
- `label` (string)
- `type` (string): HTML input type
- `placeholder` (string)
- `value` (string)
- `name` (string)
- `onChange` (function)
- `error` (string): Error message
- `hint` (string): Helper text
- `required` (boolean)
- `disabled` (boolean)
- `size` ('sm' | 'md' | 'lg')
- `icon` (ReactNode)

---

### Modal
Dialog component for focused user interactions with customizable size and actions.

**Usage:**
```jsx
import { Modal, Button } from '@/components/Common';

<Modal
  isOpen={isOpen}
  title="Confirm Cancellation"
  onClose={handleClose}
  size="md"
  footer={
    <>
      <Button onClick={handleClose}>Cancel</Button>
      <Button variant="danger" onClick={handleConfirm}>Confirm</Button>
    </>
  }
>
  Are you sure you want to cancel this appointment?
</Modal>
```

**Props:**
- `isOpen` (boolean)
- `onClose` (function)
- `title` (string)
- `children` (ReactNode): Modal content
- `footer` (ReactNode): Footer actions
- `size` ('sm' | 'md' | 'lg' | 'xl')
- `closeable` (boolean)
- `closeOnBackdropClick` (boolean)

---

### LoadingSpinner
Loading indicator for async operations with optional fullscreen mode.

**Usage:**
```jsx
import { LoadingSpinner } from '@/components/Common';

<LoadingSpinner 
  size="lg" 
  message="Loading appointments..."
  variant="spin"
/>
```

**Props:**
- `size` ('sm' | 'md' | 'lg')
- `message` (string)
- `variant` ('spin' | 'pulse')
- `fullscreen` (boolean)

---

### Tabs
Tab navigation for organizing related content sections.

**Usage:**
```jsx
import { Tabs } from '@/components/Common';

<Tabs activeTab="upcoming">
  <Tabs.Tab label="Upcoming Appointments" id="upcoming">
    <AppointmentList appointments={upcoming} />
  </Tabs.Tab>
  <Tabs.Tab label="Past Appointments" id="past">
    <AppointmentList appointments={past} />
  </Tabs.Tab>
  <Tabs.Tab label="Cancelled" id="cancelled">
    <AppointmentList appointments={cancelled} />
  </Tabs.Tab>
</Tabs>
```

**Props:**
- `activeTab` (string): ID of active tab
- `onChange` (function): Tab change handler
- `variant` ('default' | 'pills' | 'underline')

---

## Healthcare-Specific Components

### AppointmentCard
Specialized card for displaying appointment information with status, actions, and doctor details.

**Usage:**
```jsx
import { AppointmentCard } from '@/components/Common';

<AppointmentCard
  appointment={{
    id: '123',
    date: '2024-03-15',
    time: '2:00 PM',
    status: 'confirmed',
    doctorName: 'Dr. Sarah Johnson',
    specialization: 'Cardiology',
    reason: 'Regular Checkup',
    location: 'Room 304'
  }}
  onCancel={handleCancel}
  onReschedule={handleReschedule}
  onDetails={handleViewDetails}
  showActions={true}
/>
```

**Props:**
- `appointment` (object): Appointment data
- `variant` ('default' | 'upcoming' | 'past')
- `showActions` (boolean)
- `onCancel` (function)
- `onReschedule` (function)
- `onDetails` (function)

---

### DoctorCard
Display doctor profile information with ratings, availability, and booking options.

**Usage:**
```jsx
import { DoctorCard } from '@/components/Common';

<DoctorCard
  doctor={{
    id: '456',
    name: 'Dr. Sarah Johnson',
    specialization: 'Cardiology',
    experience: '10',
    qualification: 'MD, Board Certified',
    languages: ['English', 'Spanish'],
    rating: 4.8,
    reviewCount: 127,
    availability: 'available',
    image: '/path/to/image.jpg'
  }}
  onBook={handleBook}
  onView={handleView}
  showActions={true}
/>
```

**Props:**
- `doctor` (object): Doctor profile data
- `showActions` (boolean)
- `onBook` (function)
- `onView` (function)

---

## Usage Patterns

### Form Layout
```jsx
import { Button, FormField } from '@/components/Common';

<form onSubmit={handleSubmit}>
  <FormField label="Full Name" name="name" required />
  <FormField label="Phone" type="tel" name="phone" required />
  <Button type="submit" variant="primary" fullWidth>
    Submit
  </Button>
</form>
```

### List with Status
```jsx
import { Badge, Card } from '@/components/Common';

{appointments.map(apt => (
  <Card key={apt.id}>
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <span>{apt.doctorName}</span>
      <Badge variant={getStatusVariant(apt.status)}>
        {apt.status}
      </Badge>
    </div>
  </Card>
))}
```

### Error Handling
```jsx
import { Alert, Button } from '@/components/Common';

{error && (
  <Alert variant="danger" title="Error" closeable onClose={clearError}>
    {error}
  </Alert>
)}

<Button 
  loading={isLoading}
  onClick={handleSubmit}
>
  {isLoading ? 'Processing...' : 'Book Appointment'}
</Button>
```

---

## Design System

### Color Palette
- **Primary**: #007bff (Blue) - Main actions and brand
- **Secondary**: #6c757d (Gray) - Secondary actions
- **Success**: #28a745 (Green) - Positive/confirmed states
- **Danger**: #dc3545 (Red) - Destructive actions
- **Warning**: #ffc107 (Yellow) - Caution/pending states
- **Info**: #17a2b8 (Teal) - Informational states

### Status Colors
- **Pending**: Material Yellow (#fff3cd background)
- **Confirmed**: Material Green (#d4edda background)
- **Completed**: Material Cyan (#d1ecf1 background)
- **Cancelled**: Material Red (#f8d7da background)

### Typography
- **Font**: Nunito, system sans-serif
- **Sizes**: 12px, 14px, 16px (base), 18px, 24px, 28px, 32px
- **Weights**: 400 (normal), 500 (medium), 700 (bold)

### Spacing Scale
- **xs**: 5px
- **sm**: 10px
- **md**: 15px
- **lg**: 20px
- **xl**: 30px
- **2xl**: 40px

### Border Radius
- **sm**: 3px
- **md**: 8px
- **lg**: 12px
- **pill**: 20px

---

## Accessibility

All components follow WCAG 2.1 guidelines:
- Proper semantic HTML (buttons, links, form elements)
- ARIA labels and descriptions where needed
- Focus management and keyboard navigation
- Color contrast compliance
- Screen reader support

---

## Best Practices

1. **Consistency**: Use components from this library to maintain visual consistency
2. **Props**: Use TypeScript interfaces if available for better IDE support
3. **Variants**: Choose appropriate variants for context (e.g., danger for destructive actions)
4. **Loading States**: Always show loading feedback for async operations
5. **Error Handling**: Display validation errors near form fields
6. **Accessibility**: Always include proper labels and aria-labels

---

## Component Checklist

- [x] Card - Flexible container with variants
- [x] Button - Interactive element with states
- [x] Badge - Status and label indicators
- [x] Alert - Notification messages
- [x] FormField - Input wrapper with validation
- [x] Modal - Dialog component
- [x] LoadingSpinner - Async operation feedback
- [x] Tabs - Content organization
- [x] AppointmentCard - Healthcare-specific
- [x] DoctorCard - Healthcare-specific
- [x] Breadcrumbs - Navigation (existing)

---

## File Locations

- **Components**: `resources/js/components/Common/`
- **Styles**: `resources/sass/components/`
- **Exports**: `resources/js/components/Common/index.js`
