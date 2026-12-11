import React, { memo, useCallback, useMemo, useState } from 'react';
import {
    FlatList,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SOLICITUDES_PRUEBA_120 } from '../data/datosRendimiento';
import { colores, estadoTrabajo } from '../theme/colores';

const ALTURA_TARJETA = 96;
const SEPARACION_TARJETA = 10;
const ALTURA_ITEM_TOTAL = ALTURA_TARJETA + SEPARACION_TARJETA;

const TarjetaSolicitud = memo(function TarjetaSolicitud({ item, seleccionada, onPress }) {
    const infoEstado = estadoTrabajo[item.estado] || estadoTrabajo.cotizado;

    return (
        <Pressable
            onPress={() => onPress(item.id)}
            style={[
                estilos.tarjeta,
                seleccionada && estilos.tarjetaSeleccionada,
            ]}
        >
            <View style={estilos.filaSuperior}>
                <Text style={estilos.codigo}>{item.id}</Text>
                <View style={[estilos.badge, { backgroundColor: infoEstado.fondo }]}>
                    <Text style={[estilos.badgeTexto, { color: infoEstado.color }]}>
                        {infoEstado.etiqueta}
                    </Text>
                </View>
            </View>

            <Text style={estilos.cliente} numberOfLines={1}>
                {item.cliente}
            </Text>

            <View style={estilos.filaInferior}>
                <Text style={estilos.servicio} numberOfLines={1}>
                    {item.servicio}
                </Text>
                <Text style={estilos.monto}>${item.monto}</Text>
            </View>
        </Pressable>
    );
});

export default function RendimientoListaScreen({ onVolver }) {
    const [modo, setModo] = useState('flatlist');
    const [seleccionadaId, setSeleccionadaId] = useState(null);

    const totalRegistros = useMemo(() => SOLICITUDES_PRUEBA_120.length, []);

    const manejarSeleccion = useCallback((id) => {
        setSeleccionadaId((prev) => (prev === id ? null : id));
    }, []);

    const keyExtractor = useCallback((item) => item.id, []);

    const getItemLayout = useCallback((_, index) => ({
        length: ALTURA_ITEM_TOTAL,
        offset: ALTURA_ITEM_TOTAL * index,
        index,
    }), []);

    const renderItem = useCallback(
        ({ item }) => (
            <TarjetaSolicitud
                item={item}
                seleccionada={item.id === seleccionadaId}
                onPress={manejarSeleccion}
            />
        ),
        [seleccionadaId, manejarSeleccion]
    );

    return (
        <View style={estilos.contenedor}>
            <View style={estilos.cabecera}>
                <Pressable onPress={onVolver} style={estilos.botonVolver}>
                    <Text style={estilos.botonVolverTexto}>← Volver</Text>
                </Pressable>
                <View style={estilos.tituloContenedor}>
                    <Text style={estilos.titulo}>Prueba de Rendimiento</Text>
                    <Text style={estilos.subtitulo}>
                        {totalRegistros} solicitudes · Modo: {modo === 'flatlist' ? 'FlatList' : 'ScrollView'}
                    </Text>
                </View>
            </View>

            <View style={estilos.selectorModo}>
                <Pressable
                    onPress={() => setModo('scrollview')}
                    style={[
                        estilos.botonModo,
                        modo === 'scrollview' && estilos.botonModoActivo,
                    ]}
                >
                    <Text
                        style={[
                            estilos.textoModo,
                            modo === 'scrollview' && estilos.textoModoActivo,
                        ]}
                    >
                        ScrollView (Inicial)
                    </Text>
                </Pressable>

                <Pressable
                    onPress={() => setModo('flatlist')}
                    style={[
                        estilos.botonModo,
                        modo === 'flatlist' && estilos.botonModoActivo,
                    ]}
                >
                    <Text
                        style={[
                            estilos.textoModo,
                            modo === 'flatlist' && estilos.textoModoActivo,
                        ]}
                    >
                        FlatList (Optimizado)
                    </Text>
                </Pressable>
            </View>

            {modo === 'scrollview' ? (
                <ScrollView
                    style={estilos.lista}
                    contentContainerStyle={estilos.listaContenido}
                >
                    {SOLICITUDES_PRUEBA_120.map((item) => (
                        <TarjetaSolicitud
                            key={item.id}
                            item={item}
                            seleccionada={item.id === seleccionadaId}
                            onPress={manejarSeleccion}
                        />
                    ))}
                </ScrollView>
            ) : (
                <FlatList
                    style={estilos.lista}
                    contentContainerStyle={estilos.listaContenido}
                    data={SOLICITUDES_PRUEBA_120}
                    keyExtractor={keyExtractor}
                    renderItem={renderItem}
                    getItemLayout={getItemLayout}
                    initialNumToRender={12}
                    maxToRenderPerBatch={10}
                    windowSize={7}
                    removeClippedSubviews
                />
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
    selectorModo: {
        flexDirection: 'row',
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 10,
        backgroundColor: colores.tarjeta,
        borderBottomWidth: 1,
        borderBottomColor: colores.borde,
    },
    botonModo: {
        flex: 1,
        paddingVertical: 8,
        borderRadius: 8,
        backgroundColor: colores.filtro,
        alignItems: 'center',
    },
    botonModoActivo: {
        backgroundColor: colores.primario,
    },
    textoModo: {
        fontSize: 13,
        fontWeight: '600',
        color: colores.texto,
    },
    textoModoActivo: {
        color: '#ffffff',
    },
    lista: {
        flex: 1,
    },
    listaContenido: {
        padding: 16,
    },
    tarjeta: {
        height: ALTURA_TARJETA,
        marginBottom: SEPARACION_TARJETA,
        backgroundColor: colores.tarjeta,
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: colores.borde,
        justifyContent: 'space-between',
    },
    tarjetaSeleccionada: {
        borderColor: colores.primario,
        borderWidth: 2,
    },
    filaSuperior: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    codigo: {
        fontSize: 12,
        fontWeight: '700',
        color: colores.textoSuave,
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    badgeTexto: {
        fontSize: 11,
        fontWeight: '600',
    },
    cliente: {
        fontSize: 15,
        fontWeight: '700',
        color: colores.texto,
    },
    filaInferior: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    servicio: {
        flex: 1,
        fontSize: 13,
        color: colores.textoSuave,
        marginRight: 8,
    },
    monto: {
        fontSize: 14,
        fontWeight: '700',
        color: colores.exito,
    },
});
