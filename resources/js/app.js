require('./bootstrap');

import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.js';
import { renderRoutes } from './router.js';

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    {renderRoutes()}
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

if (document.getElementById('app')) {
    const root = createRoot(document.getElementById('app'));
    root.render(<App />);
}
