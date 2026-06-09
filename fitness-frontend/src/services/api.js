import axios from "axios";

const API_URL = 'http://localhost:8080/api';
const AI_SERVICE_URL = 'http://localhost:8083/api';

const api = axios.create({
    baseURL: API_URL
});

const aiApi = axios.create({
    baseURL: AI_SERVICE_URL
});

// Add auth interceptor to both instances
const addAuthHeaders = (config) => {
    const userId = localStorage.getItem('userId');
    const token = localStorage.getItem('token');

    if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
    }

    if (userId) {
        config.headers['X-User-ID'] = userId;
    }
    return config;
};

api.interceptors.request.use(addAuthHeaders);
aiApi.interceptors.request.use(addAuthHeaders);

const logError = (error) => {
    if (error.config?.hideError) {
        return Promise.reject(error);
    }
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
};

api.interceptors.response.use((response) => response, logError);
aiApi.interceptors.response.use((response) => response, logError);

// Activities
export const getActivities = () => api.get('/activities');
export const addActivity = (activity) => api.post('/activities', activity);
export const getActivityDetail = (id) => api.get(`/activities/${id}`);

// Recommendations (going through gateway)
export const getActivityRecommendation = (id, hideError = false) => api.get(`/recommendations/activity/${id}`, { hideError });
export const getUserRecommendations = (userId) => api.get(`/recommendations/user/${userId}`);

// Users
export const getUserProfile = (keycloakId) => api.get(`/users/keycloak/${keycloakId}`);