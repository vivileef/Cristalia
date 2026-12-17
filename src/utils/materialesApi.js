import { MATERIALES_API_URL } from '../constants/api';
import { encabezadosJson, fetchJson } from './apiHttp';

function normalizarMaterial(material) {
    const precioRef = Number(material?.precio_m2);
    if (
        !material ||
        (typeof material.id !== 'number' && typeof material.id !== 'string') ||
        typeof material.descripcion !== 'string' ||
        !Number.isFinite(precioRef) ||
        precioRef <= 0
    ) {
        throw new Error('La API devolvió un material con formato inválido.');
    }

    return {
        id: material.id,
        nombre: material.descripcion,
        precioRef,
    };
}

export async function cargarMaterialesAPI(token, signal) {
    const respuesta = await fetchJson(MATERIALES_API_URL, {
        headers: encabezadosJson(token),
        signal,
    });

    if (!Array.isArray(respuesta)) {
        throw new Error('La API devolvió una lista de materiales con formato inválido.');
    }

    return respuesta.map(normalizarMaterial);
}

export async function crearMaterialAPI(material, token) {
    const respuesta = await fetchJson(MATERIALES_API_URL, {
        method: 'POST',
        headers: {
            ...encabezadosJson(token),
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(material),
    });

    return normalizarMaterial(respuesta);
}

export async function actualizarMaterialAPI(materialId, material, token) {
    const respuesta = await fetchJson(`${MATERIALES_API_URL}/${encodeURIComponent(materialId)}`, {
        method: 'PUT',
        headers: {
            ...encabezadosJson(token),
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(material),
    });

    return normalizarMaterial(respuesta);
}

export async function eliminarMaterialAPI(materialId, token) {
    return fetchJson(`${MATERIALES_API_URL}/${encodeURIComponent(materialId)}`, {
        method: 'DELETE',
        headers: encabezadosJson(token),
    });
}
