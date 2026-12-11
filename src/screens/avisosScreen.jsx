import { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { CabeceraMarca } from '../components/cabecera';
import { ContenedorScroll } from '../components/contenedorScroll';
import { formatearUsd } from '../data/datosGrupo';
import { colores } from '../theme/colores';
import { estilosComunes } from '../theme/estilosComunes';
import { fuentes } from '../theme/tipografia';

export default function AvisosScreen({ trabajos = [] }) {
    const avisos = useMemo(
        () =>
            trabajos.flatMap((trabajo) =>
                (trabajo.historial ?? []).flatMap((evento, index) => {
                    const tituloEvento = evento?.titulo;
                    if (typeof tituloEvento !== 'string') return [];

                    const esSolicitud = tituloEvento === 'Cotización creada';
                    const esPago =
                        tituloEvento.startsWith('Pago recibido') ||
                        tituloEvento.startsWith('Anticipo recibido');
                    const esActualizacion =
                        tituloEvento === 'Solicitud actualizada' ||
                        tituloEvento === 'Instalación completada';

                    if (!esSolicitud && !esPago && !esActualizacion) return [];

                    const referencia = trabajo.referencia ?? 'Trabajo';
                    const titulo = esSolicitud
                        ? `Solicitud registrada · ${referencia}`
                        : esPago
                          ? `Pago registrado · ${referencia}`
                          : `${tituloEvento} · ${referencia}`;

                    return [{
                        id: `${trabajo.id}-${evento.id ?? `${tituloEvento}-${evento.fecha}-${index}`}`,
                        titulo,
                        cuerpo: esSolicitud
                            ? `${trabajo.cliente}: cotización por ${formatearUsd(trabajo.total)}.`
                            : evento.detalle ?? '',
                        fecha: evento.fecha ?? trabajo.fechaLabel ?? '',
                    }];
                }),
            ),
        [trabajos],
    );
    const [avisosLeidos, setAvisosLeidos] = useState(() => new Set());

    const marcarLeido = (id) => {
        setAvisosLeidos((prev) => new Set(prev).add(id));
    };

    const noLeidos = avisos.filter((aviso) => !avisosLeidos.has(aviso.id)).length;

    const subtitulo =
        (noLeidos > 0 ? `${noLeidos} sin leer · ` : '') + 'Recordatorios y novedades del taller.';

    return (
        <View style={styles.pantalla}>
            <CabeceraMarca titulo="Avisos" subtitulo={subtitulo} />
            <ContenedorScroll>
            {avisos.length === 0 ? (
                <View style={[estilosComunes.tarjeta, styles.vacio]}>
                    <Text style={styles.vacioTitulo}>Sin avisos por ahora</Text>
                    <Text style={styles.vacioSub}>
                        Cuando registres solicitudes o pagos, aquí aparecerán recordatorios.
                    </Text>
                </View>
            ) : null}
            {avisos.map((aviso) => (
                <Pressable
                    key={aviso.id}
                    onPress={() => marcarLeido(aviso.id)}
                    style={[
                        estilosComunes.tarjeta,
                        styles.tarjetaAviso,
                        !avisosLeidos.has(aviso.id) && styles.tarjetaNueva,
                    ]}
                >
                    <View style={styles.filaTitulo}>
                        <Text style={styles.tituloAviso}>{aviso.titulo}</Text>
                        {!avisosLeidos.has(aviso.id) ? <View style={styles.punto} /> : null}
                    </View>
                    <Text style={styles.cuerpo}>{aviso.cuerpo}</Text>
                    <Text style={styles.fecha}>{aviso.fecha}</Text>
                </Pressable>
            ))}

            </ContenedorScroll>
        </View>
    );
}

const styles = StyleSheet.create({
    pantalla: { flex: 1, backgroundColor: colores.fondo },
    tarjetaAviso: {
        marginBottom: 12,
    },
    tarjetaNueva: {
        borderColor: colores.marca,
        backgroundColor: colores.primarioClaro,
    },
    filaTitulo: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    tituloAviso: {
        fontFamily: fuentes.semibold,
        fontSize: 16,
        color: colores.texto,
        flex: 1,
    },
    punto: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: colores.marca,
        marginLeft: 8,
    },
    cuerpo: {
        fontFamily: fuentes.regular,
        fontSize: 14,
        color: colores.textoSuave,
        lineHeight: 20,
    },
    fecha: {
        fontFamily: fuentes.regular,
        fontSize: 12,
        color: colores.textoSuave,
        marginTop: 10,
    },
    vacio: { gap: 8 },
    vacioTitulo: {
        fontFamily: fuentes.semibold,
        fontSize: 16,
        color: colores.texto,
    },
    vacioSub: {
        fontFamily: fuentes.regular,
        fontSize: 14,
        color: colores.textoSuave,
        lineHeight: 20,
    },
});
