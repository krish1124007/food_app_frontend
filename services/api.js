import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL = 'https://food-anal-backend.onrender.com/api/v1';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to include the auth token
api.interceptors.request.use(
    async (config) => {
        const token = await SecureStore.getItemAsync('auth_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export const loginUser = async (email, password) => {
    try {
        const response = await api.post('/users/login', { email, password });
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : error;
    }
};

export const registerUser = async (userData) => {
    try {
        const response = await api.post('/users/create-account', userData);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : error;
    }
};

export const askToAi = async (imageUri, name, description) => {
    try {
        const formData = new FormData();
        formData.append('file', {
            uri: imageUri,
            name: 'food.jpg',
            type: 'image/jpeg',
        });
        formData.append('name_of_food', name);
        formData.append('des', description);

        const response = await api.post('/users/ask-to-ai-to-eat-or-not', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : error;
    }
};

export const acceptFood = async (nutrients, date) => {
    try {
        const response = await api.post('/users/accept-food', {
            limits_update: nutrients,
            date: date // Optional: YYYY-MM-DD
        });
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : error;
    }
};

export default api;
