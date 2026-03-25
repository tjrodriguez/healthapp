---
name: system-architecture
description: "High-level overview of the Healthcare Appointment System architecture. Use when: understanding the system, data flow, or integration points."
---

# System Architecture & Workflows

## 1. System Overview

- **Purpose**: A full-stack web application for healthcare appointments, patient management, and doctor schedules.
- **Project Structure**:
  - `README.md`: Project documentation entry point.
  - `.github/skills/`: Custom AI skill instructions.
  - `composer.json` / `package.json`: Backend/Frontend dependencies.

## 2. Technology Stack

- **Backend (API)**: Laravel 10 (PHP)
  - RESTful API design.
  - MySQL Database for data persistence.
  - Sanctum for API token authentication.
- **Frontend (SPA)**: React 18 (JS)
  - Single Page Application (SPA).
  - React Router for client-side routing.
  - Axios for API communication.
- **Styling**: SCSS (Sass)
  - BEM methodology.
  - Responsive design (Mobile-first).

## 3. High-Level Workflows

- **User Authentication**:
  - `POST /api/login` -> (Verify credentials) -> Issue Token.
  - Client stores token (localStorage/secure cookie).
- **Appointment Booking**:
  - **Patient**: Select Doctor -> Choose Slot -> Confirm (POST /api/appointments).
  - **Doctor**: View Schedule (GET /api/doctor/appointments).
- **Admin Dashboard**:
  - Manage Users (CRUD).
  - View System Analytics.

## 4. Integration Points

- **Frontend-Backend**:
  - All communication via JSON API over HTTPS.
  - Auth token included in `Authorization: Bearer <token>` header.
- **Database**:
  - Direct connection via Eloquent ORM.
  - Migrations define schema.
  - Seeders populate initial data.
