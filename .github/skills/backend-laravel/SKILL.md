---
name: backend-laravel
description: "Laravel Backend standards for the Healthcare Appointment System. Use when: implementing API endpoints, database models, or authentication."
---

# Laravel Backend Standards

## 1. Directory Structure

- **Controllers**: `app/Http/Controllers/Api/`
  - Group by role: `Patient/`, `Doctor/`, `Auth/`, `Admin/`.
  - Use Resouce Controllers (index, store, show, update, destroy).
- **Models**: `app/Models/`
  - Eloquent Models (User, Appointment, MedicalHistory) with relationships.
- **Requests**: `app/Http/Requests/`
  - Form Requests for validation (`StoreAppointmentRequest`, `UpdateProfileRequest`) to encapsulate validation logic.
- **Resources**: `app/Http/Resources/`
  - API Resources for JSON serialization (`AppointmentResource`, `UserResource`) to format responses.

## 2. API Design

- **Routes**: Use `api.php`. Prefix: `/api/v1/`.
  - Group routes by middleware (`auth:sanctum`, `role:doctor`, etc.).
- **Responses**: Use strict HTTP status codes.
  - Success: `200` (OK), `201` (Created), `204` (No Content).
  - Client Error: `400` (Bad Request), `401` (Unauth), `403` (Forbidden), `404` (Not Found), `422` (Unprocessable Entity).
  - Server Error: `500` (Internal Server Error).
- **JSON Structure**:
  ```json
  {
      "data": { /* Resource content */ },
      "meta": { "pagination": { ... } }, // If paginated
      "message": "Operation successful" // Optional
  }
  ```

## 3. Database & Models

- **Migrations**: Always generate migrations for DB changes.
- **Relationships**: Create explicit relationships (`hasMany`, `belongsTo`, `morphMany`).
- **Scopes**: Use scopes for common query filters (`scopeActive`, `scopeUpcoming`).

## 4. Authentication & Security

- Use Laravel Sanctum for API token authentication.
- Middleware:
  - `auth:sanctum`: Requires token.
  - `role:{role}`: Checks user role (patient, doctor, admin) via policies or custom middleware.
- Authorization: Use Policy classes (`AppointmentPolicy`) to secure individual resources.
