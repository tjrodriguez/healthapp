import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Centralized In-Flight Request Deduplication
const pendingRequests = new Map();

// Hook into the GET method to reuse pending promises and prevent duplicate network hits
const originalGet = api.get;
api.get = function(url, config = {}) {
    // Escape hatch for requests that explicitly want to bypass deduplication
    if (config?.bypassDeduplication) {
        return originalGet.call(api, url, config);
    }

    // Build a unique key for the request incorporating URL and query parameters
    const queryParams = config.params ? new URLSearchParams(config.params).toString() : '';
    const requestKey = `${url}${queryParams ? '?' + queryParams : ''}`;

    if (pendingRequests.has(requestKey)) {
        return pendingRequests.get(requestKey);
    }

    const promise = originalGet.call(api, url, config).finally(() => {
        // Remove the promise from the cache as soon as it resolves or rejects
        pendingRequests.delete(requestKey);
    });

    pendingRequests.set(requestKey, promise);
    return promise;
};

// Add token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Handle responses
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Unauthenticated or Forbidden handling
        if (error.response?.status === 401 || error.response?.status === 403) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            
            // For 403 (Forbidden: Role changed or invalid access) or 401: Kick to login safely
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
