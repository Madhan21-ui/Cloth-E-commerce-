
import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Attach JWT token to requests automatically
api.interceptors.request.use(
    (config) => {
        const savedAuth = localStorage.getItem('madyUser');

        if (savedAuth) {
            const authData = JSON.parse(savedAuth);

            if (authData?.token) {
                config.headers.Authorization = `Bearer ${authData.token}`;
            }
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
