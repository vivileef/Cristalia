import { Platform } from 'react-native';

const apiHost = Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1';
export const API_BASE_URL =
    process.env.EXPO_PUBLIC_API_BASE_URL ||
    (process.env.EXPO_PUBLIC_API_URL
        ? process.env.EXPO_PUBLIC_API_URL.replace(/\/solicitudes\/?$/, '')
        : `http://${apiHost}:8000/api`);

export const SOLICITUDES_API_URL =
    process.env.EXPO_PUBLIC_API_URL || `${API_BASE_URL}/solicitudes`;
export const TRABAJOS_API_URL = `${API_BASE_URL}/trabajos`;
export const PAGOS_API_URL = `${API_BASE_URL}/pagos`;
export const MATERIALES_API_URL = `${API_BASE_URL}/materiales`;

export const PUBLICACIONES_API_URL = 'https://jsonplaceholder.typicode.com/posts?_limit=5';

export const TOKEN_LOGIN_API_URL = 'https://dummyjson.com/auth/login';
export const TOKEN_PROTECTED_API_URL = 'https://dummyjson.com/auth/me';
