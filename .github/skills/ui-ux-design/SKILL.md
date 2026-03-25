---
name: ui-ux-design
description: "UI/UX & Design System standards for the Healthcare Appointment System. Use when: styling components, designing layouts, or naming classes."
---

# UI/UX & Design System Standards

## 1. Directory Structure

- **Styles**: `resources/scss/`
  - `Global/`: Global base, reset, mixins.
  - `Components/`: BEM-structured CSS for specific components (Buttons, Cards).
  - `Pages/`: Page-specific styles (e.g., `dashboard.scss`).
  - `Themes/`: Color definitions (`color.scss`, `var.scss`).

## 2. Methodology: BEM (Block Element Modifier)

- **Block**: `.card` (The standalone entity).
- **Element**: `.card__title` (The part within).
- **Modifier**: `.card--primary`, `.card--disabled` (The variant).
- **Example**:
  ```scss
  .button {
      &__icon { ... }
      &--large { ... }
  }
  ```

## 3. Responsive Design

- **Grid System**: Use responsive grid layouts (CSS Grid/Flexbox).
  - Breakpoints: `small` (576px), `medium` (768px), `large` (992px), `xlarge` (1200px).
- **Mobile First**: Design for mobile, then expand.
- **Media Queries**: Use mixins (`@include respond-to('medium')`).

## 4. Accessibility (A11y)

- **Semantic HTML**: `<header>`, `<nav>`, `<main>`, `<article>`, `<footer>`.
- **Contrast**: Ensure sufficient text contrast (WCAG AA).
- **Keyboard Navigation**: Focus indicators (`:focus-visible`).
- **ARIA**: Use roles (`aria-role`) and labels (`aria-label`) where needed.

## 5. UI Components

- **Colors**: Define palette in `_color.scss`.Primary/Secondary/Success/Error.
- **Typography**: Define scale in `_typography.scss`.
- **Spacing**: Use standard spacing units (rem/em).
