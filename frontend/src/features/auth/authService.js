
import api from '../../services/api';

const register = async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
};

const login = async (userData) => {
    const start = performance.now();

    try {
        const response = await api.post('/auth/login', userData);

        console.log(
            `Login API completed in ${(performance.now() - start).toFixed(0)} ms`
        );

        return response.data;
    } catch (error) {
        console.error(
            `Login API failed after ${(performance.now() - start).toFixed(0)} ms`,
            error.response?.data || error.message
        );

        throw error;
    }
};

const authService = {
    register,
    login
};

export default authService;
