# Healthcare Design System Enhancement

Comprehensive design system documentation for the Healthcare Appointment System, built on established SCSS variables, mixins, and BEM methodology.

## Table of Contents
1. [Color System](#color-system)
2. [Typography](#typography)
3. [Spacing & Layout](#spacing--layout)
4. [Shadows & Elevation](#shadows--elevation)
5. [Animations & Transitions](#animations--transitions)
6. [Responsive Design](#responsive-design)
7. [Accessibility](#accessibility)
8. [Healthcare-Specific Patterns](#healthcare-specific-patterns)

---

## Color System

### Core Palette

#### Primary Color: #007bff (Medical Blue)
- **Usage**: Primary actions, links, brand elements
- **Psychology**: Trust, professionalism, healthcare
- **Accessible**: Passes WCAG AA contrast with white text

```scss
$primary-color: #007bff;
@include button($bg-color: $primary-color);
```

#### Status Colors
- **Success**: #28a745 (Green) - Confirmed, completed
- **Pending**: #ffc107 (Amber) - Waiting, unconfirmed
- **Warning**: #ff9800 (Orange) - Attention needed
- **Danger**: #dc3545 (Red) - Cancellation, errors

### Status States

Healthcare appointment system uses semantic color mapping:

```scss
// Appointment Status Colors
$status-pending: #fff3cd;          // Light yellow background
$status-pending-text: #856404;     // Dark yellow text

$status-confirmed: #d4edda;        // Light green background
$status-confirmed-text: #155724;   // Dark green text

$status-completed: #d1ecf1;        // Light blue background
$status-completed-text: #0c5460;   // Dark blue text

$status-cancelled: #f8d7da;        // Light red background
$status-cancelled-text: #721c24;   // Dark red text
```

### Neutral Scale

```scss
$white: #ffffff;
$gray-100: #f5f5f5;   // Very light (backgrounds)
$gray-200: #e0e0e0;   // Light (borders, disabled)
$gray-300: #dee2e6;   // Light-Medium (borders)
$gray-400: #ddd;      // Medium
$gray-500: #666;      // Medium-Dark (secondary text)
$gray-600: #333;      // Dark (primary text)
```

### Usage Patterns

**Never hardcode colors** - always use variables:

```scss
// ✗ Bad
.appointment-card {
    color: #333;
    background-color: #fff;
}

// ✓ Good
.appointment-card {
    color: $dark-color;
    background-color: $white;
}
```

**For healthcare states, use semantic variables:**

```scss
// Status badge
.appointment-status {
    background-color: $status-confirmed;
    color: $status-confirmed-text;
}
```

---

## Typography

### Font Stack
```scss
$font-family: 'Nunito', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
```

**Why Nunito?** Clean, friendly, highly readable, excellent for medical/healthcare context.

### Font Sizes

```scss
$font-size-xs: 12px;    // Label text, small badges
$font-size-sm: 14px;    // Captions, form text
$font-size-base: 16px;  // Body text (baseline)
$font-size-lg: 18px;    // Subheadings
$font-size-xl: 24px;    // Section headings
$font-size-2xl: 28px;   // Page headings
$font-size-3xl: 32px;   // Hero text
```

### Font Weights

```scss
$font-weight-normal: 400;    // Regular body text
$font-weight-medium: 500;    // Labels, interactive elements
$font-weight-bold: 700;      // Headings, emphasis
```

### Hierarchy Example

```jsx
<h1 style={{ fontSize: '$font-size-3xl', fontWeight: '$font-weight-bold' }}>
  Page Title
</h1>
<h2 style={{ fontSize: '$font-size-2xl', fontWeight: '$font-weight-bold' }}>
  Section Heading
</h2>
<h3 style={{ fontSize: '$font-size-lg', fontWeight: '$font-weight-bold' }}>
  Component Title
</h3>
<p style={{ fontSize: '$font-size-base', fontWeight: '$font-weight-normal' }}>
  Body text with regular weight.
</p>
```

### Line Height
- **Body text**: 1.6 (improved readability for medical content)
- **Headings**: 1.2 (tighter but professional)
- **Form text**: 1.5 (accessible for input labels)

---

## Spacing & Layout

### Spacing Scale
Follows 8px base unit (industry standard):

```scss
$spacing-xs: 5px;       // Minimal internal spacing
$spacing-sm: 10px;      // Small margins/padding
$spacing-md: 15px;      // Medium (default)
$spacing-lg: 20px;      // Large (main padding)
$spacing-xl: 30px;      // Extra large
$spacing-2xl: 40px;     // Component separation
```

### Usage Pattern

```scss
.appointment-card {
    padding: $spacing-lg;        // Main padding
    margin-bottom: $spacing-md;  // Gap between items
    
    &__header {
        margin-bottom: $spacing-md;
        
        h3 {
            margin-top: 0;
            margin-bottom: $spacing-xs;
        }
    }
}
```

### Border Radius

```scss
$border-radius-sm: 3px;       // Subtle (input focus)
$border-radius: 4px;          // Small buttons
$border-radius-md: 8px;       // Cards, moderate curves
$border-radius-lg: 12px;      // Large cards, dialogs
$border-radius-pill: 20px;    // Badges, pills
```

### Container Queries

```scss
.appointment-card {
    padding: $spacing-lg;
    
    @include respond-to('md') {
        padding: $spacing-xl;
    }
    
    // For complex layouts
    @media (max-width: 400px) {
        flex-direction: column;
    }
}
```

---

## Shadows & Elevation

### Shadow System
Used to indicate elevation/hierarchy:

```scss
$shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);     // Subtle
$shadow: 0 2px 4px rgba(0, 0, 0, 0.1);         // Default
$shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);      // Medium
$shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);    // Large
```

### Elevation Levels

**Level 0**: No shadow (flat design)
```scss
.card--flat { box-shadow: none; }
```

**Level 1**: Subtle shadow (default cards)
```scss
.card--default { box-shadow: $shadow-sm; }
```

**Level 2**: Noticeable shadow (interactive cards)
```scss
.card--elevated { box-shadow: $shadow-md; }
```

**Level 3**: Strong shadow (modals, important content)
```scss
.modal { box-shadow: $shadow-lg; }
```

### Best Practices

- Use shadows for hierarchy, not decoration
- Cards in lists: `$shadow-sm`
- Interactive/hoverable: `$shadow-md`
- Modals/overlays: `$shadow-lg`
- Hover state: increase shadow subtly

---

## Animations & Transitions

### Available Transitions

```scss
$transition-fast: 0.15s ease;      // Quick feedback (hover effects)
$transition: 0.2s ease;            // Standard (most interactions)
$transition-slow: 0.3s ease;       // Prominent (modal open)
```

### Usage Examples

```scss
// Button hover
.care-button {
    transition: background-color $transition, box-shadow $transition;
    
    &:hover {
        background-color: darken($primary-color, 10%);
        box-shadow: $shadow-md;
    }
}

// Card interaction
.care-card--interactive {
    transition: transform $transition, box-shadow $transition;
    
    &:hover {
        transform: translateY(-2px);
        box-shadow: $shadow-md;
    }
}

// Entrance animation
.care-alert {
    animation: slideIn 0.3s ease;
    
    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateY(-10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
}
```

### Easing Functions

- **ease**: Natural motion (default)
- **ease-in**: Starts slow (for exits)
- **ease-out**: Ends fast (for entrances)
- **ease-in-out**: Smooth start and end

### Healthcare Animation Considerations

✓ **Use subtle animations**
- Improves perceived performance
- Guides user attention
- Accessible (respects prefers-reduced-motion)

✗ **Avoid excessive motion**
- Can cause accessibility issues
- Unprofessional in medical context
- Distracting

---

## Responsive Design

### Breakpoints

```scss
$breakpoint-sm: 576px;    // Mobile (landscape)
$breakpoint-md: 768px;    // Tablet
$breakpoint-lg: 992px;    // Desktop
$breakpoint-xl: 1200px;   // Large desktop
$breakpoint-2xl: 1600px;  // Extra large
```

### Mobile-First Approach

**Always start with mobile styles, then enhance for larger screens:**

```scss
// Mobile (base - no breakpoint needed)
.appointment-card {
    display: flex;
    flex-direction: column;
    padding: $spacing-md;
}

// Tablet and up
@include respond-to('md') {
    flex-direction: row;
    padding: $spacing-lg;
}

// Desktop and up
@include respond-to('lg') {
    padding: $spacing-xl;
}
```

### Responsive Mixin Usage

```scss
@include respond-to('sm') {
    // Styles for min-width: 576px
}

@include respond-to('md') {
    // Styles for min-width: 768px
}

@include respond-to('lg') {
    // Styles for min-width: 992px
}

@include respond-to('xl') {
    // Styles for min-width: 1200px
}
```

### Grid Layout (Healthcare Dashboard)

```scss
.appointment-grid {
    @include grid-auto-fit(300px);  // Desktop: 300px+ per item
}

// Responsive override
@include respond-to('sm') {
    @include grid-auto-fit(250px);  // Tablet: 250px+ per item
}
```

---

## Accessibility

### Color Contrast

All color combinations meet WCAG AA standards (4.5:1 minimum):

```scss
// ✓ Accessible
color: $dark-color;              // #333 on #fff
background-color: $primary-color; // #007bff on #fff

// Always verify with axe DevTools
```

### Focus States

Every interactive element must have clear focus:

```scss
.care-button,
.care-input,
a {
    &:focus-visible {
        outline: 2px solid $primary-color;
        outline-offset: 2px;
    }
}
```

### Semantic HTML

```jsx
// ✓ Good
<button onClick={handleClick}>Click Me</button>

// ✗ Bad
<div onClick={handleClick}>Click Me</div>
```

### ARIA Labels

```jsx
// Form field
<input aria-label="Email address" type="email" />

// Status badge
<span aria-label="Appointment confirmed" role="status">✓</span>

// Icon-only button
<button aria-label="Close dialog"></button>
```

### Screen Reader Support

```scss
// Hide from sighted users, visible to screen readers
.sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border-width: 0;
}
```

---

## Healthcare-Specific Patterns

### Appointment Status Badge

```jsx
import { Badge } from '@/components/Common';

function AppointmentStatus({ status }) {
    const statusMap = {
        'pending': 'warning',
        'confirmed': 'success',
        'completed': 'info',
        'cancelled': 'danger'
    };

    return <Badge variant={statusMap[status]}>{status}</Badge>;
}
```

### Doctor Profile Card

```scss
.care-doctor-card {
    @include card;
    
    // Profile section with image
    &__image {
        width: 100px;
        height: 100px;
        border-radius: $border-radius-md;
        object-fit: cover;
    }
    
    // Rating display
    &__rating {
        font-size: $font-size-lg;
        color: $warning-color;  // Star color
    }
}
```

### Time Slot Selection

```scss
.care-time-slots {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
    gap: $spacing-md;
}

.care-time-slot {
    padding: $spacing-md;
    border: 2px solid $gray-300;
    background-color: $white;
    cursor: pointer;
    
    &--selected {
        background-color: $primary-color;
        color: $white;
        border-color: $primary-color;
    }
    
    &--unavailable {
        opacity: 0.5;
        cursor: not-allowed;
    }
}
```

### Patient Information Form

```scss
.care-form-row {
    display: grid;
    grid-template-columns: 1fr;
    gap: $spacing-lg;
    
    @include respond-to('md') {
        grid-template-columns: repeat(2, 1fr);
    }
}

.care-form-field {
    display: flex;
    flex-direction: column;
    
    &__label {
        font-weight: $font-weight-medium;
        margin-bottom: $spacing-xs;
    }
    
    &__error {
        color: $danger-color;
        font-size: $font-size-xs;
        margin-top: $spacing-xs;
    }
}
```

---

## Implementation Checklist

- [ ] Use SCSS variables for all colors
- [ ] Use spacing scale consistently
- [ ] Apply responsive design mobile-first
- [ ] Include focus states for all interactive elements
- [ ] Test color contrast with axe DevTools
- [ ] Use semantic HTML
- [ ] Include ARIA labels where needed
- [ ] Optimize animations (disabled for prefers-reduced-motion)
- [ ] Test on actual devices (not just browser dev tools)
- [ ] Update COMPONENT_LIBRARY.md with new components

---

## Resources

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [Axe DevTools for Chrome](https://chrome.google.com/webstore)
- [Healthcare UI Best Practices](https://www.nngroup.com/articles/design-medical-apps/)
- [Material Design System](https://material.io/design)

---

## Design Tokens Export

Future enhancement: Export design system as CSS Custom Properties:

```css
:root {
    /* Colors */
    --color-primary: #007bff;
    --color-success: #28a745;
    
    /* Spacing */
    --spacing-xs: 5px;
    --spacing-md: 15px;
    
    /* Typography */
    --font-size-base: 16px;
    --font-family: 'Nunito', sans-serif;
}
```

This allows runtime theming and tooling integration.
