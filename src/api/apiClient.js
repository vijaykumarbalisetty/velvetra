// When running via Vite dev server (npm run dev), requests to /api/ are proxied to Django at port 8000.
// When accessing Django directly at port 8000, Django itself handles /api/ routes.
// Both modes work with this relative URL.
export const API_BASE_URL = '/api';

export async function fetchApi(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
        'Accept': 'application/json',
        ...options.headers
    };

    if (!(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
        if (options.body) {
            options.body = JSON.stringify(options.body);
        }
    }

    try {
        const response = await fetch(url, { ...options, headers });
        if (response.status === 204) return null;

        const data = await response.json();

        if (!response.ok) {
            // Handle DRF validation error format: { field_name: ["error message"] }
            if (typeof data === 'object' && !data.message && !data.error) {
                const errorMessages = Object.entries(data).map(([field, errors]) => {
                    if (Array.isArray(errors)) return `${field}: ${errors[0]}`;
                    return `${field}: ${errors}`;
                });
                if (errorMessages.length > 0) {
                    throw new Error(errorMessages.join(' | '));
                }
            }
            throw new Error(data.message || data.error || 'API Request failed');
        }
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}
