import { SOLICITUDES_API_URL, TRABAJOS_API_URL } from '../constants/api';
import { encabezadosJson, fetchJson } from './apiHttp';

function validarTrabajos(trabajos) {
    if (
        !Array.isArray(trabajos) ||
        !trabajos.every(
            (trabajo) =>
                trabajo &&
                (typeof trabajo.id === 'string' || typeof trabajo.id === 'number') &&
                typeof trabajo.referencia === 'string' &&
                typeof trabajo.cliente === 'string' &&
                typeof trabajo.descripcion === 'string' &&
                typeof trabajo.total === 'number' &&
                typeof trabajo.pagado === 'number' &&
                typeof trabajo.estado === 'string',
        )
    ) {
        throw new Error('La API devolvió una lista de trabajos con formato inválido.');
    }

    return trabajos;
}

export async function cargarTrabajosAPI(token, signal) {
    return validarTrabajos(
        await fetchJson(TRABAJOS_API_URL, {
            headers: encabezadosJson(token),
            signal,
        }),
    );
}

export async function sincronizarTrabajosAPI(trabajos, token) {
    const trabajosGuardados = await fetchJson(TRABAJOS_API_URL, {
        method: 'PUT',
        headers: {
            ...encabezadosJson(token),
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ trabajos }),
    });

    return validarTrabajos(trabajosGuardados);
}

export async function cargarSolicitudesAPI(token, signal) {
    const solicitudes = await fetchJson(SOLICITUDES_API_URL, {
        headers: encabezadosJson(token),
        signal,
    });

    if (
        !Array.isArray(solicitudes) ||
        !solicitudes.every(
            (solicitud) =>
                solicitud &&
                (typeof solicitud.id === 'string' || typeof solicitud.id === 'number') &&
                typeof solicitud.asunto === 'string' &&
                typeof solicitud.estado === 'string',
        )
    ) {
        throw new Error('La API devolvió una lista de solicitudes con formato inválido.');
    }

    return solicitudes;
}
