---
name: frontend-react
description: "React Frontend standards for the Healthcare Appointment System. Use when: building components, managing state, routing, or integrating APIs."
---

# React Frontend Standards

## 1. Directory Structure

- **Components**: `resources/js/components/<Domain>/`
  - Group by feature domain: `Patient/`, `Doctor/`, `Auth/`, `Admin/`.
  - Prefer functional components.
- **Context**: `resources/js/context/`
  - Global state (Auth, Theme). `useAuth()` hook for session data.
- **API**: `resources/js/api/`
  - `axios.js`: Centralized Axios instance with interceptors.
- **Router**: `resources/js/router.js`
  - Define routes with role-based protection (`allowedRoles`).

## 2. Component Design

- **Functional Components**: Use React Hooks (`useState`, `useEffect`) exclusively. Class components are discouraged.
- **Data Fetching**:
  - Fetch data inside `useEffect` on mount.
  - Implement `loading`, `error`, and `data` states.
  - Use `async/await` syntax for cleaner async code.
- **Props**: Pass data down explicitly. Avoid prop drilling deep hierarchies; use Context for global data.

## 3. State Management

- **Local State (`useState`)**: For UI state (modal open/close, form inputs).
- **Global State (`useContext`)**: For authenticaton (`user`, `token`, `role`) and app-wide settings.
- **Ref (`useRef`)**: Use sparingly for direct DOM access (e.g., focusing inputs).

## 4. API Integration

- Import the configured axios instance: `import api from '../../api/axios';`.
- Handle errors gracefully:
  ```javascript
  try {
      const response = await api.get('/endpoint');
      setData(response.data.data);
  } catch (error) {
      if (error.response?.status === 401) {
          // Handled by interceptor, redirect to login
      }
      setError(error.message);
  }
  ```
