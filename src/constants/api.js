import { Platform } from 'react-native';
import Constants from 'expo-constants';

const getApiBaseUrl = () => {
    if (Platform.OS === 'web') {
        return 'http://localhost:8000/api';
    }

    const hostUri = Constants.expoConfig?.hostUri;

    if (hostUri) {
        const host = hostUri.split(':')[0];
        return `http://${host}:8000/api`;
    }

    return process.env.EXPO_PUBLIC_API_BASE_URL || '';
};

export const API_BASE_URL = getApiBaseUrl();

export const SOLICITUDES_API_URL =
    process.env.EXPO_PUBLIC_API_URL ||
    `${API_BASE_URL}/solicitudes`;

export const TRABAJOS_API_URL = `${API_BASE_URL}/trabajos`;
export const PAGOS_API_URL = `${API_BASE_URL}/pagos`;
export const MATERIALES_API_URL = `${API_BASE_URL}/materiales`;

export const PUBLICACIONES_API_URL = 'https://jsonplaceholder.typicode.com/posts?_limit=5';

export const TOKEN_LOGIN_API_URL = 'https://dummyjson.com/auth/login';
export const TOKEN_PROTECTED_API_URL = 'https://dummyjson.com/auth/me';
