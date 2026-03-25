/**
 * Healthcare Appointment System - Component Library
 * Central export file for all reusable UI components
 *
 * Common Components:
 * - Card: Flexible container for grouping related content
 * - Button: Interactive action element with multiple variants
 * - Badge: Small inline labels and status indicators
 * - Alert: Important user notifications
 * - FormField: Input wrapper with validation and error states
 * - Modal: Dialog for focused interactions
 * - LoadingSpinner: Loading indicator for async operations
 * - Tabs: Content organization and navigation
 *
 * Healthcare-specific Components:
 * - AppointmentCard: Display appointment information
 * - DoctorCard: Display doctor profile information
 * - Breadcrumbs: Navigation path indicator (existing)
 *
 * Usage Examples:
 * import { Card, Button, Badge } from '@/components/Common';
 * or individual imports:
 * import Card from '@/components/Common/Card';
 */

// Core UI Components
export { default as Card } from './Card';
export { default as Button } from './Button';
export { default as Badge } from './Badge';
export { default as Alert } from './Alert';
export { default as FormField } from './FormField';
export { default as Modal } from './Modal';
export { default as LoadingSpinner } from './LoadingSpinner';
export { default as Tabs } from './Tabs';

// Healthcare-specific Components
export { default as AppointmentCard } from './AppointmentCard';
export { default as DoctorCard } from './DoctorCard';
export { default as Breadcrumbs } from './Breadcrumbs';
