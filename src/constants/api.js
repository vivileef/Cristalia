import { Platform } from 'react-native';

const apiHost = Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1';

export const SOLICITUDES_API_URL =
    process.env.EXPO_PUBLIC_API_URL || `http://${apiHost}:8000/api/solicitudes`;

export const PUBLICACIONES_API_URL = 'https://jsonplaceholder.typicode.com/posts?_limit=5';

export const TOKEN_LOGIN_API_URL = 'https://dummyjson.com/auth/login';
export const TOKEN_PROTECTED_API_URL = 'https://dummyjson.com/auth/me';
