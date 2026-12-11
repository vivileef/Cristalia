import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import Boton from '../components/Boton';
import { CabeceraVolver } from '../components/cabecera';
import { SOLICITUDES_API_URL } from '../constants/api';
import { colores } from '../theme/colores';
import { fuentes } from '../theme/tipografia';

function SolicitudItem({ solicitud }) {
    return (
        <View style={styles.tarjeta}>
            <Text style={styles.asunto}>{solicitud.asunto}</Text>
            <Text style={styles.detalle}>ID: {solicitud.id}</Text>
            <Text style={styles.estado}>Estado: {solicitud.estado}</Text>
        </View>
    );
}

export default function SolicitudesAPI({ onVolver }) {
    const [solicitudes, setSolicitudes] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [intento, setIntento] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        let activo = true;

        async function cargarSolicitudes() {
            setCargando(true);
            setError('');
            setSolicitudes([]);

            try {
                const respuesta = await fetch(SOLICITUDES_API_URL, {
                    headers: { Accept: 'application/json' },
                    signal: controller.signal,
                });

                if (!respuesta.ok) {
                    throw new Error(`El servidor respondió con estado HTTP ${respuesta.status}.`);
                }

                const datos = await respuesta.json();
                const respuestaValida =
                    Array.isArray(datos) &&
                    datos.every(
                        (solicitud) =>
                            solicitud &&
                            (typeof solicitud.id === 'string' || typeof solicitud.id === 'number') &&
                            typeof solicitud.asunto === 'string' &&
                            typeof solicitud.estado === 'string',
                    );

                if (!respuestaValida) {
                    throw new Error('La respuesta debe ser una lista con id, asunto y estado.');
                }

                if (activo) setSolicitudes(datos);
            } catch (e) {
                if (e instanceof Error && e.name === 'AbortError') return;
                if (activo) {
                    const detalle = e instanceof Error ? e.message : 'Error de conexión desconocido.';
                    setError(`No se pudieron cargar las solicitudes. ${detalle}`);
                }
            } finally {
                if (activo) setCargando(false);
            }
        }

        cargarSolicitudes();

        return () => {
            activo = false;
            controller.abort();
        };
    }, [intento]);

    const reintentar = () => setIntento((actual) => actual + 1);

    return (
        <View style={styles.pantalla}>
            <CabeceraVolver
                titulo="Solicitudes API"
                subtitulo="Registros cargados desde Laravel."
                onVolver={onVolver}
            />
            {cargando ? (
                <View style={styles.estadoVista}>
                    <ActivityIndicator size="large" color={colores.marca} />
                    <Text style={styles.mensaje}>Cargando solicitudes...</Text>
                </View>
            ) : error ? (
                <View style={styles.estadoVista}>
                    <Text style={styles.errorTitulo}>No hay conexión con la API</Text>
                    <Text style={styles.mensaje}>{error}</Text>
                    <Boton texto="Reintentar" onPress={reintentar} />
                </View>
            ) : (
                <FlatList
                    data={solicitudes}
                    keyExtractor={(solicitud) => String(solicitud.id)}
                    renderItem={({ item }) => <SolicitudItem solicitud={item} />}
                    contentContainerStyle={styles.lista}
                    ListHeaderComponent={
                        <Text style={styles.url}>GET {SOLICITUDES_API_URL}</Text>
                    }
                    ListEmptyComponent={
                        <Text style={styles.mensaje}>La API respondió correctamente, pero no hay solicitudes.</Text>
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    pantalla: {
        flex: 1,
        backgroundColor: colores.fondo,
    },
    lista: {
        padding: 20,
        paddingBottom: 36,
        gap: 12,
        flexGrow: 1,
    },
    tarjeta: {
        backgroundColor: colores.tarjeta,
        borderColor: colores.borde,
        borderWidth: 1,
        borderRadius: 16,
        padding: 16,
        gap: 6,
    },
    asunto: {
        fontFamily: fuentes.semibold,
        fontSize: 16,
        color: colores.texto,
    },
    detalle: {
        fontFamily: fuentes.regular,
        fontSize: 13,
        color: colores.textoSuave,
    },
    estado: {
        fontFamily: fuentes.semibold,
        fontSize: 13,
        color: colores.marca,
    },
    url: {
        fontFamily: fuentes.regular,
        fontSize: 12,
        color: colores.textoSuave,
        marginBottom: 4,
    },
    estadoVista: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
        gap: 16,
    },
    errorTitulo: {
        fontFamily: fuentes.semibold,
        fontSize: 18,
        color: colores.texto,
        textAlign: 'center',
    },
    mensaje: {
        fontFamily: fuentes.regular,
        fontSize: 14,
        color: colores.textoSuave,
        lineHeight: 20,
        textAlign: 'center',
    },
});
