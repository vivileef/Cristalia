import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const CLAVE_TRABAJOS = '@cristalia/trabajos';
const CLAVE_TOKEN = 'cristalia.auth-token';
const CLAVE_USUARIO = '@cristalia/usuario';

async function leerToken() {
    if (Platform.OS === 'web') {
        return AsyncStorage.getItem(CLAVE_TOKEN);
    }

    return SecureStore.getItemAsync(CLAVE_TOKEN);
}

async function guardarToken(token) {
    if (Platform.OS === 'web') {
        await AsyncStorage.setItem(CLAVE_TOKEN, token);
        return;
    }

    await SecureStore.setItemAsync(CLAVE_TOKEN, token);
}

async function eliminarToken() {
    if (Platform.OS === 'web') {
        await AsyncStorage.removeItem(CLAVE_TOKEN);
        return;
    }

    await SecureStore.deleteItemAsync(CLAVE_TOKEN);
}

export async function restaurarDatosApp() {
    const [rawTrabajos, rawUsuario, token] = await Promise.all([
        AsyncStorage.getItem(CLAVE_TRABAJOS),
        AsyncStorage.getItem(CLAVE_USUARIO),
        leerToken(),
    ]);

    let trabajos = null;
    if (rawTrabajos) {
        const parsed = JSON.parse(rawTrabajos);
        if (Array.isArray(parsed)) trabajos = parsed;
    }

    const usuario = rawUsuario ? JSON.parse(rawUsuario) : null;
    await AsyncStorage.removeItem('@cristalia/sesion');

    return { trabajos, token, usuario };
}

export async function persistirTrabajos(trabajos) {
    await AsyncStorage.setItem(CLAVE_TRABAJOS, JSON.stringify(trabajos ?? []));
}

export async function persistirSesion(token, usuario) {
    await guardarToken(token);
    await AsyncStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
}

export async function eliminarSesion() {
    await Promise.all([
        eliminarToken(),
        AsyncStorage.removeItem(CLAVE_USUARIO),
        AsyncStorage.removeItem('@cristalia/sesion'),
    ]);
}
