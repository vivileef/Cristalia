export class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

export async function fetchJson(url, options = {}) {
    const response = await fetch(url, options);
    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error(`La API devolvió una respuesta inválida (HTTP ${response.status}).`);
    }

    if (!response.ok) {
        const mensajeValidacion = Object.values(data?.errors ?? {})
            .flat()
            .find((mensaje) => typeof mensaje === 'string');
        const mensaje =
            mensajeValidacion ||
            data?.message ||
            `El servidor respondió con estado HTTP ${response.status}.`;

        throw new ApiError(mensaje, response.status);
    }

    return data;
}

export function encabezadosJson(token) {
    return {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
}
