import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

const SolicitudesContext = createContext(null);

export function SolicitudesProvider({ children }) {
    const [solicitudes, setSolicitudes] = useState([]);
    const siguienteId = useRef(0);

    const agregarSolicitud = useCallback((solicitud) => {
        const nuevaSolicitud = {
            ...solicitud,
            id: `${Date.now()}-${++siguienteId.current}`,
        };
        setSolicitudes((actuales) => [...actuales, nuevaSolicitud]);
    }, []);

    const eliminarSolicitud = useCallback((id) => {
        setSolicitudes((actuales) => actuales.filter((solicitud) => solicitud.id !== id));
    }, []);

    const valor = useMemo(
        () => ({ solicitudes, agregarSolicitud, eliminarSolicitud }),
        [solicitudes, agregarSolicitud, eliminarSolicitud],
    );

    return <SolicitudesContext.Provider value={valor}>{children}</SolicitudesContext.Provider>;
}

export function useSolicitudes() {
    const contexto = useContext(SolicitudesContext);
    if (!contexto) {
        throw new Error('useSolicitudes debe usarse dentro de SolicitudesProvider.');
    }
    return contexto;
}
