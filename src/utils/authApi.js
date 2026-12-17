import { API_BASE_URL } from '../constants/api';
import { encabezadosJson, fetchJson } from './apiHttp';

async function autenticar(ruta, datos) {
    const respuesta = await fetchJson(`${API_BASE_URL}/${ruta}`, {
        method: 'POST',
        headers: {
            ...encabezadosJson(),
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(datos),
    });

    if (
        typeof respuesta?.token !== 'string' ||
        !respuesta.user ||
        typeof respuesta.user.id !== 'number' ||
        typeof respuesta.user.name !== 'string' ||
        typeof respuesta.user.email !== 'string'
    ) {
        throw new Error('La API no devolvió una sesión válida.');
    }

    return { token: respuesta.token, usuario: respuesta.user };
}

export function iniciarSesionAPI(email, password) {
    return autenticar('login', { email, password });
}

export function registrarUsuarioAPI(name, email, password) {
    return autenticar('register', {
        name,
        email,
        password,
        password_confirmation: password,
    });
}

export async function obtenerUsuarioAPI(token, signal) {
    const usuario = await fetchJson(`${API_BASE_URL}/user`, {
        headers: encabezadosJson(token),
        signal,
    });

    if (
        typeof usuario?.id !== 'number' ||
        typeof usuario.name !== 'string' ||
        typeof usuario.email !== 'string'
    ) {
        throw new Error('La API no devolvió un usuario válido.');
    }

    return usuario;
}

export function cerrarSesionAPI(token) {
    return fetchJson(`${API_BASE_URL}/logout`, {
        method: 'POST',
        headers: encabezadosJson(token),
    });
}
