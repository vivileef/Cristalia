import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { colores } from '../theme/colores';

const URL_VALIDA = 'https://jsonplaceholder.typicode.com/users?_limit=8';
const URL_INVALIDA = 'https://servidor-inexistente-cristalia.invalid/api/solicitudes';

const SERVICIOS_ESP = [
    'Ventanal templado 10mm',
    'Puerta corrediza aluminio',
    'Mampara de baño esmerilada',
    'Baranda de vidrio laminado',
    'Fachada flotante doble vidrio',
    'Espejo biselado a medida',
    'División de oficina acústica',
    'Techo policarbonato y aluminio',
];

/**
 * Registra datos técnicos básicos del error sin almacenar información sensible
 * (sin tokens, credenciales ni datos personales).
 */
function crearRegistroTecnicoAnonimizado(error, urlUsada, codigoHttp = null) {
    let host = 'desconocido';
    try {
        host = new URL(urlUsada).host;
    } catch {
        host = 'url-invalida';
    }

    return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
        host,
        codigoHttp,
        tipoError: error?.name || 'Error',
        detalleTecnico: error?.message || 'Fallo de red o tiempo de espera agotado',
    };
}

export default function ControlErroresAPIScreen({ onVolver }) {
    const [simularFalla, setSimularFalla] = useState(false);
    const [cargando, setCargando] = useState(false);
    const [datos, setDatos] = useState([]);
    const [mensajeUsuario, setMensajeUsuario] = useState(null);
    const [registrosTecnicos, setRegistrosTecnicos] = useState([]);

    const consultarAPI = useCallback(async (usarUrlInvalida = simularFalla) => {
        const urlObjetivo = usarUrlInvalida ? URL_INVALIDA : URL_VALIDA;
        setCargando(true);
        setMensajeUsuario(null);

        try {
            const respuesta = await fetch(urlObjetivo);

            if (!respuesta.ok) {
                const errHttp = new Error(`Respuesta HTTP ${respuesta.status}`);
                errHttp.name = 'HttpError';
                errHttp.status = respuesta.status;
                throw errHttp;
            }

            const json = await respuesta.json();
            setDatos(Array.isArray(json) ? json : []);
        } catch (error) {
            setDatos([]);
            setMensajeUsuario(
                'No pudimos conectar con el servidor en este momento. Verifica tu conexión a internet o intenta nuevamente.'
            );

            const registro = crearRegistroTecnicoAnonimizado(
                error,
                urlObjetivo,
                error?.status ?? null
            );
            setRegistrosTecnicos((prev) => [registro, ...prev].slice(0, 5));
            console.warn('[ControlErroresAPI]', JSON.stringify(registro));
        } finally {
            setCargando(false);
        }
    }, [simularFalla]);

    useEffect(() => {
        consultarAPI(false);
    }, []);

    const alternarSimulacion = () => {
        const nuevoEstado = !simularFalla;
        setSimularFalla(nuevoEstado);
        consultarAPI(nuevoEstado);
    };

    return (
        <View style={estilos.contenedor}>
            <View style={estilos.cabecera}>
                <Pressable onPress={onVolver} style={estilos.botonVolver}>
                    <Text style={estilos.botonVolverTexto}>← Volver</Text>
                </Pressable>
                <View style={estilos.tituloContenedor}>
                    <Text style={estilos.titulo}>Control de Errores API</Text>
                    <Text style={estilos.subtitulo}>
                        try / catch / finally · Reintento y registro anonimizado
                    </Text>
                </View>
            </View>

            <View style={estilos.panelControl}>
                <Pressable
                    onPress={alternarSimulacion}
                    style={[
                        estilos.botonModo,
                        simularFalla ? estilos.botonFallaActiva : estilos.botonNormal,
                    ]}
                >
                    <Text style={estilos.botonModoTexto}>
                        {simularFalla
                            ? 'Modo: Servidor incorrecto (Falla simulada)'
                            : 'Modo: Servidor válido (Conexión normal)'}
                    </Text>
                </Pressable>
            </View>

            {cargando ? (
                <View style={estilos.estadoCentro}>
                    <ActivityIndicator size="large" color={colores.primario} />
                    <Text style={estilos.textoEstado}>Consultando información...</Text>
                </View>
            ) : mensajeUsuario ? (
                <View style={estilos.tarjetaError}>
                    <Text style={estilos.errorTitulo}>Problema de comunicación</Text>
                    <Text style={estilos.errorMensaje}>{mensajeUsuario}</Text>
                    <Pressable
                        onPress={() => consultarAPI(simularFalla)}
                        style={estilos.botonReintentar}
                    >
                        <Text style={estilos.botonReintentarTexto}>Reintentar</Text>
                    </Pressable>
                </View>
            ) : (
                <FlatList
                    data={datos}
                    keyExtractor={(item) => String(item.id)}
                    contentContainerStyle={estilos.listaContenido}
                    renderItem={({ item, index }) => (
                        <View style={estilos.tarjetaDato}>
                            <View style={estilos.datoFilaSuperior}>
                                <Text style={estilos.datoId}>Solicitud #{item.id}</Text>
                                <Text style={estilos.datoBadge}>Sincronizado</Text>
                            </View>
                            <Text style={estilos.datoTitulo}>Cliente: {item.name}</Text>
                            <Text style={estilos.datoSubtitulo} numberOfLines={1}>
                                Servicio: {SERVICIOS_ESP[index % SERVICIOS_ESP.length]}
                            </Text>
                        </View>
                    )}
                />
            )}

            {registrosTecnicos.length > 0 && (
                <View style={estilos.panelLogs}>
                    <Text style={estilos.logsTitulo}>
                        Registro técnico anonimizado (últimos eventos)
                    </Text>
                    {registrosTecnicos.map((log) => (
                        <Text key={log.id} style={estilos.logLinea}>
                            {log.timestamp} | {log.tipoError} | host: {log.host} |{' '}
                            {log.detalleTecnico}
                        </Text>
                    ))}
                </View>
            )}
        </View>
    );
}

const estilos = StyleSheet.create({
    contenedor: {
        flex: 1,
        backgroundColor: colores.fondo,
    },
    cabecera: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 10,
        backgroundColor: colores.tarjeta,
        borderBottomWidth: 1,
        borderBottomColor: colores.borde,
    },
    botonVolver: {
        paddingVertical: 6,
        paddingRight: 12,
    },
    botonVolverTexto: {
        fontSize: 15,
        fontWeight: '600',
        color: colores.primario,
    },
    tituloContenedor: {
        flex: 1,
    },
    titulo: {
        fontSize: 17,
        fontWeight: '700',
        color: colores.texto,
    },
    subtitulo: {
        fontSize: 12,
        color: colores.textoSuave,
        marginTop: 2,
    },
    panelControl: {
        padding: 12,
        backgroundColor: colores.tarjeta,
        borderBottomWidth: 1,
        borderBottomColor: colores.borde,
    },
    botonModo: {
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 8,
        alignItems: 'center',
    },
    botonNormal: {
        backgroundColor: colores.exito,
    },
    botonFallaActiva: {
        backgroundColor: colores.advertencia,
    },
    botonModoTexto: {
        color: '#ffffff',
        fontWeight: '700',
        fontSize: 13,
    },
    estadoCentro: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    textoEstado: {
        marginTop: 10,
        color: colores.textoSuave,
        fontSize: 14,
    },
    tarjetaError: {
        margin: 16,
        padding: 18,
        backgroundColor: colores.tarjeta,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colores.advertencia,
        alignItems: 'center',
    },
    errorTitulo: {
        fontSize: 16,
        fontWeight: '700',
        color: colores.texto,
        marginBottom: 8,
    },
    errorMensaje: {
        fontSize: 14,
        color: colores.textoSuave,
        textAlign: 'center',
        marginBottom: 16,
    },
    botonReintentar: {
        backgroundColor: colores.primario,
        paddingVertical: 10,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    botonReintentarTexto: {
        color: '#ffffff',
        fontWeight: '700',
        fontSize: 14,
    },
    listaContenido: {
        padding: 16,
    },
    tarjetaDato: {
        backgroundColor: colores.tarjeta,
        padding: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colores.borde,
        marginBottom: 10,
    },
    datoFilaSuperior: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    datoId: {
        fontSize: 12,
        fontWeight: '700',
        color: colores.primario,
    },
    datoBadge: {
        fontSize: 11,
        fontWeight: '600',
        color: colores.exito,
        backgroundColor: colores.primarioClaro,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    datoTitulo: {
        fontSize: 15,
        fontWeight: '700',
        color: colores.texto,
        marginBottom: 2,
    },
    datoSubtitulo: {
        fontSize: 13,
        color: colores.textoSuave,
    },
    panelLogs: {
        backgroundColor: '#111827',
        padding: 12,
        borderTopWidth: 1,
        borderTopColor: colores.borde,
    },
    logsTitulo: {
        color: '#f9fafb',
        fontSize: 12,
        fontWeight: '700',
        marginBottom: 6,
    },
    logLinea: {
        color: '#d1d5db',
        fontSize: 11,
        marginBottom: 4,
    },
});
