# Component Library Extension Guide

This guide explains how to extend the Healthcare UI Component Library with new components or enhancements.

## Table of Contents
1. [Creating New Components](#creating-new-components)
2. [Component Structure](#component-structure)
3. [Styling Guidelines](#styling-guidelines)
4. [Testing Components](#testing-components)
5. [Documentation](#documentation)

---

## Creating New Components

### Step 1: Create Component File
Create a new React component in `resources/js/components/Common/`:

```jsx
// resources/js/components/Common/YourComponent.jsx
import React from 'react';

/**
 * YourComponent
 * Brief description of what this component does
 *
 * @component
 * @example
 * <YourComponent prop1="value" prop2={true} />
 *
 * @param {Object} props
 * @param {String} props.prop1 - Description of prop1
 * @param {Boolean} props.prop2 - Description of prop2
 * @param {String} props.className - Additional CSS classes
 */
function YourComponent({ prop1, prop2, className = '' }) {
    const componentClasses = [
        'care-your-component',
        className
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className={componentClasses}>
            {/* Component content */}
        </div>
    );
}

export default YourComponent;
```

### Step 2: Create SCSS Stylesheet
Create corresponding styles in `resources/sass/components/`:

```scss
// resources/sass/components/_your-component.scss
/**
 * Your Component Styles
 * Description of what this component does
 */

.care-your-component {
    // Base styles
    
    // Variants
    &--variant1 {
        // Variant 1 styles
    }
    
    // Sub-elements (BEM)
    &__element {
        // Element styles
    }
    
    &__element--modifier {
        // Modifier styles
    }
}
```

### Step 3: Update SCSS Imports
Add your component to `resources/sass/app.scss`:

```scss
// Import your new component style
@import 'components/your-component';
```

### Step 4: Export Component
Add to `resources/js/components/Common/index.js`:

```javascript
export { default as YourComponent } from './YourComponent';
```

### Step 5: Document Component
Update `COMPONENT_LIBRARY.md` with usage example and prop documentation.

---

## Component Structure

### File Organization
```
resources/
├── js/
│   └── components/
│       └── Common/
│           ├── YourComponent.jsx          # React component
│           ├── index.js                   # Exports
│           ├── Card.jsx
│           ├── Button.jsx
│           └── ...
└── sass/
    └── components/
        ├── _your-component.scss           # Component styles
        ├── _card.scss
        ├── _button.scss
        └── ...
```

### Component Template
```jsx
import React from 'react';

/**
 * ComponentName
 * Concise description and purpose
 *
 * @component
 * @example
 * <ComponentName prop="value" />
 *
 * @param {Type} props.propName - Description
 */
function ComponentName({
    propName,
    className = '',
    ...rest
}) {
    // Combine classes using BEM convention
    const classes = [
        'care-component-name',
        className
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className={classes} {...rest}>
            Content
        </div>
    );
}

export default ComponentName;
```

---

## Styling Guidelines

### BEM Methodology
Follow BEM (Block Element Modifier) naming convention:

```scss
.care-block {
    // Block: main component
    
    &__element {
        // Element: child component
    }
    
    &__element--modifier {
        // Modifier: variation or state
    }
    
    &--variant {
        // Variant: alternative styling
    }
}
```

### Use Design System Variables
Always use SCSS variables from `_variables.scss`:

```scss
.care-component {
    color: $primary-color;           // Colors
    padding: $spacing-lg;            // Spacing
    font-size: $font-size-base;      // Typography
    border-radius: $border-radius-md; // Border radius
    box-shadow: $shadow;             // Shadows
    background-color: $white;        // Base colors
    
    &:hover {
        transition: color $transition;
    }
}
```

### Use Mixins for Common Patterns
Leverage existing mixins from `_mixins.scss`:

```scss
.care-component {
    @include card;                   // Card styles
    @include button;                 // Button styles
    @include flex-center;            // Flexbox utilities
    @include respond-to('md') {      // Responsive design
        // Tablet styles
    }
}
```

### Accessibility Considerations
```scss
.care-component {
    // Focus states
    &:focus-visible {
        outline: 2px solid $primary-color;
        outline-offset: 2px;
    }
    
    // Disabled state
    &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
    
    // Responsive for all screen sizes
    @include respond-to('sm') {
        // Mobile-optimized styles
    }
}
```

---

## Testing Components

### Unit Testing Pattern
```jsx
import { render, screen, fireEvent } from '@testing-library/react';
import YourComponent from './YourComponent';

describe('YourComponent', () => {
    test('renders with correct text', () => {
        render(<YourComponent />);
        expect(screen.getByText('expected text')).toBeInTheDocument();
    });

    test('handles click events', () => {
        const handleClick = jest.fn();
        render(<YourComponent onClick={handleClick} />);
        
        fireEvent.click(screen.getByRole('button'));
        expect(handleClick).toHaveBeenCalled();
    });

    test('applies className prop', () => {
        render(<YourComponent className="custom-class" />);
        expect(screen.getByRole('region')).toHaveClass('custom-class');
    });
});
```

### Accessibility Testing
```jsx
import { axe } from 'jest-axe';

test('has no accessibility violations', async () => {
    const { container } = render(<YourComponent />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
});
```

---

## Documentation

### JSDoc Comments
Always include comprehensive JSDoc comments:

```jsx
/**
 * ComponentName
 * A brief description of what this component does
 * and when/why to use it.
 *
 * @component
 * @example
 * const handleClick = () => console.log('clicked');
 * return <ComponentName onClick={handleClick} />
 *
 * @param {Object} props - Component props
 * @param {String} props.propName - Description of prop
 * @param {Boolean} props.optional - Optional prop description
 * @param {Function} props.onClick - Handler function
 * @param {React.ReactNode} props.children - Child elements
 * @returns {React.ReactElement} The rendered component
 */
```

### README Entry
Add to `COMPONENT_LIBRARY.md`:

```markdown
### ComponentName
Brief description of the component

**Usage:**
\`\`\`jsx
import { ComponentName } from '@/components/Common';

<ComponentName prop="value">
  Content
</ComponentName>
\`\`\`

**Props:**
- \`prop\` (type): Description
```

### Example Usage
```markdown
**Example:**
\`\`\`jsx
<ComponentName
  variant="default"
  disabled={false}
  onChange={handleChange}
/>
\`\`\`
```

---

## Example: Creating a TimeSlot Component

### 1. Component File
```jsx
// TimeSlot.jsx
function TimeSlot({ 
    time, 
    available = true, 
    selected = false, 
    onClick,
    className = ''
}) {
    const classes = [
        'care-time-slot',
        !available && 'care-time-slot--unavailable',
        selected && 'care-time-slot--selected',
        className
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <button
            className={classes}
            disabled={!available}
            onClick={onClick}
            aria-pressed={selected}
        >
            {time}
        </button>
    );
}

export default TimeSlot;
```

### 2. Styles
```scss
// _time-slot.scss
.care-time-slot {
    padding: $spacing-md $spacing-lg;
    border: 1px solid $gray-300;
    background-color: $white;
    border-radius: $border-radius;
    cursor: pointer;
    transition: all $transition;

    &:hover:not(:disabled) {
        border-color: $primary-color;
        box-shadow: $shadow-sm;
    }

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

### 3. Register Component
```javascript
// index.js - add export
export { default as TimeSlot } from './TimeSlot';
```

---

## Performance Optimization

### Use React.memo for Pure Components
```jsx
const PureComponent = React.memo(({ prop1, prop2 }) => {
    return <div>{prop1} {prop2}</div>;
});
```

### Memoize Callbacks
```jsx
const Component = ({ items, onSelect }) => {
    const handleSelect = useCallback((item) => {
        onSelect(item);
    }, [onSelect]);

    return items.map(item => (
        <div key={item.id} onClick={() => handleSelect(item)} />
    ));
};
```

### Lazy Load Components
```jsx
const HeavyComponent = React.lazy(() => import('./HeavyComponent'));

function App() {
    return (
        <Suspense fallback={<LoadingSpinner />}>
            <HeavyComponent />
        </Suspense>
    );
}
```

---

## Versioning and Changelog

Update `COMPONENT_LIBRARY.md` when adding new components:

```markdown
## Version History

### v1.1.0 (2024-03-15)
- Added TimeSlot component
- Enhanced Button with icon support
- Improved accessibility for Modal

### v1.0.0 (2024-03-01)
- Initial component library release
```

---

## Questions & Support

For questions about component development:
1. Check existing component implementations
2. Review SCSS variables and mixins
3. Test accessibility with axe DevTools
4. Update documentation when creating new components
