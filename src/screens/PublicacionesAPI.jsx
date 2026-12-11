import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import Boton from '../components/Boton';
import { CabeceraVolver } from '../components/cabecera';
import { PUBLICACIONES_API_URL } from '../constants/api';
import { colores } from '../theme/colores';
import { fuentes } from '../theme/tipografia';

function PublicacionItem({ publicacion }) {
    return (
        <View style={styles.tarjeta}>
            <Text style={styles.identificador}>Publicación #{publicacion.id}</Text>
            <Text style={styles.tituloPublicacion}>{publicacion.title}</Text>
            <Text style={styles.cuerpo}>{publicacion.body}</Text>
        </View>
    );
}

export default function PublicacionesAPI({ onVolver }) {
    const [publicaciones, setPublicaciones] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [intento, setIntento] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        let activo = true;

        async function cargarPublicaciones() {
            setCargando(true);
            setError('');
            setPublicaciones([]);

            try {
                const respuesta = await fetch(PUBLICACIONES_API_URL, {
                    headers: { Accept: 'application/json' },
                    signal: controller.signal,
                });

                if (!respuesta.ok) {
                    throw new Error(`El servidor respondió con estado HTTP ${respuesta.status}.`);
                }

                const datos = await respuesta.json();
                const respuestaValida =
                    Array.isArray(datos) &&
                    datos.length === 5 &&
                    datos.every(
                        (publicacion) =>
                            publicacion &&
                            typeof publicacion.id === 'number' &&
                            typeof publicacion.title === 'string' &&
                            typeof publicacion.body === 'string',
                    );

                if (!respuestaValida) {
                    throw new Error('La respuesta no contiene cinco publicaciones válidas.');
                }

                if (activo) setPublicaciones(datos);
            } catch (e) {
                if (e instanceof Error && e.name === 'AbortError') return;
                if (activo) {
                    const detalle = e instanceof Error ? e.message : 'Error de conexión desconocido.';
                    setError(`No se pudieron cargar las publicaciones. ${detalle}`);
                }
            } finally {
                if (activo) setCargando(false);
            }
        }

        cargarPublicaciones();

        return () => {
            activo = false;
            controller.abort();
        };
    }, [intento]);

    const reintentar = () => setIntento((actual) => actual + 1);

    return (
        <View style={styles.pantalla}>
            <CabeceraVolver
                titulo="Publicaciones API"
                subtitulo="Información de ejemplo desde JSONPlaceholder."
                onVolver={onVolver}
            />
            {cargando ? (
                <View style={styles.estadoVista}>
                    <ActivityIndicator size="large" color={colores.marca} />
                    <Text style={styles.mensaje}>Cargando publicaciones...</Text>
                </View>
            ) : error ? (
                <View style={styles.estadoVista}>
                    <Text style={styles.errorTitulo}>No hay conexión con el servicio</Text>
                    <Text style={styles.mensaje}>{error}</Text>
                    <Boton texto="Reintentar" onPress={reintentar} />
                </View>
            ) : (
                <FlatList
                    data={publicaciones}
                    keyExtractor={(publicacion) => String(publicacion.id)}
                    renderItem={({ item }) => <PublicacionItem publicacion={item} />}
                    contentContainerStyle={styles.lista}
                    ListHeaderComponent={
                        <View style={styles.encabezadoLista}>
                            <Text style={styles.mensajeExito}>Se cargaron {publicaciones.length} publicaciones.</Text>
                            <Text style={styles.url}>GET {PUBLICACIONES_API_URL}</Text>
                            <Boton texto="Volver a consultar" variante="secundario" onPress={reintentar} />
                        </View>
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
    },
    encabezadoLista: {
        gap: 12,
        marginBottom: 4,
    },
    tarjeta: {
        backgroundColor: colores.tarjeta,
        borderColor: colores.borde,
        borderWidth: 1,
        borderRadius: 16,
        padding: 16,
        gap: 8,
    },
    identificador: {
        fontFamily: fuentes.semibold,
        fontSize: 12,
        color: colores.marca,
    },
    tituloPublicacion: {
        fontFamily: fuentes.semibold,
        fontSize: 16,
        color: colores.texto,
        textTransform: 'capitalize',
    },
    cuerpo: {
        fontFamily: fuentes.regular,
        fontSize: 14,
        color: colores.textoSuave,
        lineHeight: 20,
    },
    url: {
        fontFamily: fuentes.regular,
        fontSize: 12,
        color: colores.textoSuave,
    },
    estadoVista: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
        gap: 16,
    },
    mensajeExito: {
        fontFamily: fuentes.semibold,
        fontSize: 14,
        color: colores.exito,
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