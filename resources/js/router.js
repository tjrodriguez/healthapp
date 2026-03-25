import React from 'react';
import { Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.js';

// Components
import Login from './components/Auth/Login.js';
import Register from './components/Auth/Register.js';
import PatientDashboard from './components/Patient/PatientDashboard.js';
import PatientProfileSetup from './components/Patient/PatientProfileSetup.js';
import BookAppointment from './components/Patient/BookAppointment.js';
import DoctorDashboard from './components/Doctor/DoctorDashboard.js';
import DoctorSchedule from './components/Doctor/DoctorSchedule.js';
import DoctorArchive from './components/Doctor/DoctorArchive.js';
import AdminDashboard from './components/Admin/AdminDashboard.js';
import AdminArchive from './components/Admin/AdminArchive.js';

/**
 * Protected Route Component
 * Wraps routes that require authentication and role-based access
 */
export function ProtectedRoute({ children, allowedRoles }) {
    const { user, loading } = useAuth();

    if (loading) {
        return <div style={{ padding: '20px', textAlign: 'center' }}>Loading...</div>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

/**
 * Route Configuration
 * 
 * To add a new route:
 * 1. Import the component at the top
 * 2. Add an object to the routes array with:
 *    - path: the URL path
 *    - element: the component to render
 *    - isPublic: true (for public routes) OR allowedRoles: ['role1', 'role2'] (for protected routes)
 */
export const routes = [
    // Public Routes
    {
        path: '/login',
        element: <Login />,
        isPublic: true
    },
    {
        path: '/register',
        element: <Register />,
        isPublic: true
    },
    {
        path: '/',
        element: <Navigate to="/login" replace />,
        isPublic: true
    },
    
    // Patient Routes
    {
        path: '/patient/dashboard',
        element: <PatientDashboard />,
        allowedRoles: ['patient']
    },
    {
        path: '/patient/setup',
        element: <PatientProfileSetup />,
        allowedRoles: ['patient']
    },
    {
        path: '/patient/book-appointment',
        element: <BookAppointment />,
        allowedRoles: ['patient']
    },
    
    // Doctor Routes
    {
        path: '/doctor/dashboard',
        element: <DoctorDashboard />,
        allowedRoles: ['doctor']
    },
    {
        path: '/doctor/schedule',
        element: <DoctorSchedule />,
        allowedRoles: ['doctor']
    },
    {
        path: '/doctor/archive',
        element: <DoctorArchive />,
        allowedRoles: ['doctor']
    },
    
    // Admin Routes
    {
        path: '/admin/dashboard',
        element: <AdminDashboard />,
        allowedRoles: ['admin']
    },
    {
        path: '/admin/archive',
        element: <AdminArchive />,
        allowedRoles: ['admin']
    }
];

/**
 * Helper function to render routes
 * Automatically wraps protected routes with ProtectedRoute component
 */
export function renderRoutes() {
    return routes.map((route, index) => {
        if (route.isPublic) {
            return <Route key={index} path={route.path} element={route.element} />;
        }
        
        return (
            <Route
                key={index}
                path={route.path}
                element={
                    <ProtectedRoute allowedRoles={route.allowedRoles}>
                        {route.element}
                    </ProtectedRoute>
                }
            />
        );
    });
}
