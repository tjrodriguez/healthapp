# Healthcare Appointment System Requirements & Features

**Document ID:** HAS-SRF-001  
**Version:** 1.1.2  
**Last Updated:** 2026-03-25  
**Status:** Active

## 1) Purpose
This document is the single, version-controlled reference for system requirements and implemented features of the Healthcare Appointment System.

## 2) Scope
The system supports role-based healthcare appointment operations for:
- Patients
- Doctors
- Administrators

It covers authentication, scheduling, appointment lifecycle management, dashboards, archiving, reporting support, and frontend UX/navigation standards.

## 3) System Context
- **Backend:** Laravel API (Sanctum auth, role middleware, Eloquent models)
- **Frontend:** React SPA (Axios + React Router)
- **Data:** MySQL via Laravel migrations/seeders
- **Styling:** SCSS

## 4) Functional Requirements

### 4.1 Authentication & Access Control
- The system shall authenticate users via API login and token-based access.
- The system shall enforce role-based route access for `admin`, `doctor`, and `patient`.
- The system shall provide protected endpoints for each role dashboard and operations.

### 4.2 Patient Requirements
- The system shall allow patients to view dashboard statistics and upcoming appointments.
- The system shall allow patients to browse doctors and specializations.
- The system shall allow patients to book appointments only in doctor-defined available schedules.
- The system shall validate selected appointment dates against the doctor's predefined weekly availability.
- The system shall prevent selection of dates outside the doctor's configured schedule.
- The system shall display only valid and available dates in the booking calendar interface.
- The system shall ensure real-time synchronization of occupied slots to prevent double booking.
- The system shall provide user feedback for invalid date/time selection (e.g., outside availability, already booked).
- The system shall provide an interactive booking calendar with clickable available slots.
- The system shall auto-fill booking fields when a calendar slot is selected.
- The system shall support slot lock/unlock behavior during booking to avoid accidental edits.
- The system shall allow patients to cancel eligible appointments.

### 4.3 Doctor Requirements
- The system shall provide doctors with dashboard metrics and appointment views.
- The system shall allow doctors to manage weekly schedule entries (create/update/delete).
- The system shall allow doctors to define recurring weekly availability schedules (e.g., Monday-Friday, specific time ranges).
- The system shall ensure that schedule changes dynamically update patient-facing availability calendars.
- The system shall prevent overlapping schedule entries for the same doctor.
- The system shall allow doctors to update appointment status (`pending`, `confirmed`, `completed`, `cancelled`, `rescheduled`).
- The system shall allow doctor-side rescheduling with updated date/time and notes.
- The system shall provide archive visibility for doctor-relevant archived appointments.

### 4.4 Admin Requirements
- The system shall provide an admin dashboard with system-level operational data.
- The system shall allow admin management of users and appointments.
- The system shall provide archived appointment views at admin level.
- The system shall restrict appointment restoration/unarchive authority to admin role.

### 4.5 Appointment Lifecycle & Archiving
- The system shall track appointment statuses across the full lifecycle.
- The system shall automatically archive inactive/completed records based on archive rules.
- The system shall implement time-based or status-based auto-archiving rules (e.g., completed after X days).
- The system shall filter dashboard-facing lists to active records by default.
- The system shall ensure that archived records are excluded from active scheduling operations.
- The system shall maintain audit metadata for archived records (`archived_at`, `archived_by`).
- The system shall enforce that only administrators can restore archived records, regardless of origin.
- The system shall allow archived views through explicit archive context/endpoints.

### 4.6 API Reliability & Synchronization
- The system shall avoid complete UI failure when one of multiple dashboard requests fails.
- The system shall reduce duplicate requests through in-flight request guards.
- The system shall avoid unnecessary background polling when the browser tab is hidden.
- The system shall refresh relevant data on focus/visibility restore and sync events.
- The system shall support event-driven or near real-time updates for appointment slot availability.
- The system shall ensure data consistency between doctor and patient dashboards during concurrent booking operations.
- The system shall fail safely on forbidden access (403), revalidate role context, and redirect appropriately.

### 4.7 UX & Navigation Requirements
- The system shall maintain a healthcare-themed visual style across role modules.
- The system shall include breadcrumb navigation for module hierarchy and user orientation.
- The system shall ensure that time slots are rendered as interactive (clickable) UI components.
- The system shall visually distinguish available slots, occupied slots, and disabled/unavailable dates.
- The system shall follow responsive design principles for mobile and desktop compatibility.
- The system shall maintain consistent UI components across all role dashboards.
- The system shall provide consistent topbar context labels per module/page.

### 4.8 Scheduling & Validation Logic
- The system shall validate appointment requests using date, time, and weekday matching against doctor schedules.
- The system shall ensure time zone consistency (Philippine Time - UTC+8) across all scheduling operations.
- The system shall prevent booking if the selected time overlaps with an existing appointment.
- The system shall prevent booking if the selected date does not match the doctor's available weekday.
- The system shall prevent booking if the selected time falls outside the defined schedule range.
- The system shall implement conflict detection queries before confirming bookings.
- The system shall return descriptive validation errors for rejected booking attempts.

### 4.9 Requirements Documentation Governance
- The development process shall ensure that all functional and non-functional requirements are accurately applied, maintained, and synchronized within `SYSTEM_REQUIREMENTS.md`.
- The system shall treat `SYSTEM_REQUIREMENTS.md` as the authoritative source of system specifications and implementation reference.
- The system shall implement and enforce all specifications defined in `SYSTEM_REQUIREMENTS.md`, ensuring that all functional and non-functional requirements are fully integrated into the system architecture, modules, and workflows.
- The development workflow shall require requirement updates in `SYSTEM_REQUIREMENTS.md` whenever related features, validations, workflows, or constraints are added, changed, or removed.

## 5) Feature Inventory (Implemented)

### 5.1 Backend Features
- Role-based middleware for endpoint protection.
- Controllers for auth, patient, doctor, schedule, appointment, admin, and specialization flows.
- Appointment archive attributes and model-level archive helpers.
- Active/archived filtering logic in patient/doctor/admin API flows.
- Admin unarchive behavior that clears archive markers.

### 5.2 Frontend Features
- Role dashboards for admin, doctor, and patient.
- Doctor appointment/schedule management views.
- Patient booking workflow with interactive availability slot selection.
- Archived appointment views for doctor/admin modules.
- Fetch optimization patterns (dedupe guards, visibility-aware refresh).
- Breadcrumb component and shared breadcrumb styling for cross-module hierarchy.

## 6) Non-Functional Requirements
- **Security:** authenticated API access and role-restricted operations.
- **Reliability:** resilient multi-request loading and degraded-mode tolerance.
- **Performance:** minimized redundant API calls and reduced hidden-tab polling.
- **Maintainability:** centralized, version-controlled requirements documentation.
- **Usability:** clear role-based navigation and contextual module headers.
- **Scalability:** support increasing numbers of users and appointments without performance degradation.
- **Data Integrity:** enforce constraints to prevent duplicate or conflicting appointment records.
- **Availability:** ensure high uptime for scheduling operations.

## 7) Traceability Matrix (Requirement to Module)
| Requirement Area | Primary Backend Modules | Primary Frontend Modules |
|---|---|---|
| Auth & Roles | `AuthController`, `CheckRole` middleware | `AuthContext`, login flow |
| Patient Booking | `PatientController`, `AppointmentController` | `PatientDashboard`, `BookAppointment` |
| Doctor Scheduling | `DoctorController`, `DoctorScheduleController` | `DoctorDashboard`, `DoctorSchedule` |
| Admin Oversight | `AdminController` | `AdminDashboard`, `AdminArchive` |
| Archiving & Restore | `Appointment` model + API controllers | `DoctorArchive`, `AdminArchive` |
| Sync & Fetch Optimization | role API controllers | dashboards/schedule components |
| Breadcrumb UX | N/A | `Common/Breadcrumbs` + dashboard/archive pages |

## 8) Document Maintenance Process
To keep this file current:
1. Update this document in the same pull request as requirement/feature changes.
2. Increment version using semantic intent:
   - **MAJOR**: breaking requirement/model changes
   - **MINOR**: new features/requirements
   - **PATCH**: clarifications/doc-only fixes
3. Update **Last Updated** date and append an entry to the change log.
4. Ensure requirement statements use “shall” language for consistency.
5. Verify that all implemented functional/non-functional changes remain synchronized with this document before merge.
6. Treat discrepancies between implementation and this file as documentation defects that must be resolved.
7. Validate that architecture, module-level behaviors, and workflow logic remain aligned with all applicable requirements in this document.

## 9) Change Log
- **1.1.2 (2026-03-25):** Added explicit enforcement and full-integration requirement for all specifications in `SYSTEM_REQUIREMENTS.md` across architecture, modules, and workflows; extended maintenance validation controls.
- **1.1.1 (2026-03-25):** Added documentation governance requirements (Section 4.9) establishing `SYSTEM_REQUIREMENTS.md` as the authoritative synchronized specification source; strengthened maintenance controls.
- **1.1.0 (2026-03-25):** Added patient/doctor scheduling constraints, archiving control refinements, new scheduling-validation section (4.8), API synchronization clarifications, UX interaction standards, and additional non-functional requirements.
- **1.0.0 (2026-03-25):** Initial consolidated requirements and features baseline created.
