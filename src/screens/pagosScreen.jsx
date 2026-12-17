import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CabeceraMarca } from '../components/cabecera';
import { ContenedorScroll } from '../components/contenedorScroll';
import AvisoSincronizacion from '../components/AvisoSincronizacion';
import { colores } from '../theme/colores';
import { estilosComunes } from '../theme/estilosComunes';
import { formatearUsd, saldoPendiente } from '../data/datosGrupo';
import { cargarPagosAPI } from '../utils/trabajosApi';

export default function PagosScreen({
    trabajos = [],
    token,
    onRegistrarPago,
}) {
    const [pagos, setPagos] = useState([]);
    const [cargandoPagos, setCargandoPagos] = useState(true);
    const [errorPagos, setErrorPagos] = useState('');
    const [intento, setIntento] = useState(0);
    const totalRecibido = trabajos.reduce((total, trabajo) => total + (Number(trabajo.pagado) || 0), 0);
    const totalPendiente = trabajos.reduce((total, trabajo) => total + saldoPendiente(trabajo), 0);

    useEffect(() => {
        const controller = new AbortController();
        let activo = true;
        setCargandoPagos(true);
        setErrorPagos('');

        cargarPagosAPI(token, controller.signal)
            .then((resultado) => {
                if (activo) setPagos(resultado);
            })
            .catch((error) => {
                if (!activo || error?.name === 'AbortError') return;
                setErrorPagos(
                    error instanceof Error
                        ? error.message
                        : 'No se pudo cargar el historial de pagos.',
                );
            })
            .finally(() => {
                if (activo) setCargandoPagos(false);
            });

        return () => {
            activo = false;
            controller.abort();
        };
    }, [token, intento]);

    return (
        <View style={styles.pantalla}>
            <CabeceraMarca titulo="Pagos" subtitulo="Cobros recibidos y saldos pendientes." />
            <ContenedorScroll>
                <View style={styles.resumen}>
                    <View style={styles.resumenItem}>
                        <Text style={styles.resumenEtiqueta}>Recibido</Text>
                        <Text style={styles.resumenValor}>{formatearUsd(totalRecibido)}</Text>
                    </View>
                    <View style={styles.separador} />
                    <View style={styles.resumenItem}>
                        <Text style={styles.resumenEtiqueta}>Por cobrar</Text>
                        <Text style={styles.resumenValor}>{formatearUsd(totalPendiente)}</Text>
                    </View>
                </View>

                <Text style={styles.tituloLista}>Pagos por cliente</Text>
                {errorPagos ? (
                    <AvisoSincronizacion
                        mensaje={errorPagos}
                        onReintentar={() => setIntento((actual) => actual + 1)}
                    />
                ) : null}
                {cargandoPagos ? (
                    <View style={styles.estadoCarga}>
                        <ActivityIndicator color={colores.marca} />
                        <Text style={styles.vacioTexto}>Cargando historial de pagos…</Text>
                    </View>
                ) : null}
                {trabajos.length === 0 ? (
                    <View style={[estilosComunes.tarjeta, styles.vacio]}>
                        <Text style={styles.vacioTitulo}>Todavía no hay clientes registrados</Text>
                        <Text style={styles.vacioTexto}>
                            Cuando registres una solicitud, aparecerá aquí para consultar o cobrar su saldo.
                        </Text>
                    </View>
                ) : null}

                {trabajos.map((trabajo) => {
                    const saldo = saldoPendiente(trabajo);

                    return (
                        <View key={trabajo.id} style={[estilosComunes.tarjeta, styles.tarjeta]}>
                            <View style={styles.encabezadoTarjeta}>
                                <View style={styles.infoCliente}>
                                    <Text style={styles.cliente}>{trabajo.cliente}</Text>
                                    <Text style={styles.referencia}>
                                        {trabajo.referencia} · {trabajo.descripcion}
                                    </Text>
                                </View>
                                <Ionicons
                                    name={saldo > 0 ? 'time-outline' : 'checkmark-circle-outline'}
                                    size={22}
                                    color={saldo > 0 ? colores.advertencia : colores.exito}
                                />
                            </View>

                            <View style={styles.filaDato}>
                                <Text style={styles.etiquetaDato}>Total</Text>
                                <Text style={styles.valorDato}>{formatearUsd(trabajo.total)}</Text>
                            </View>
                            <View style={styles.filaDato}>
                                <Text style={styles.etiquetaDato}>Pagado</Text>
                                <Text style={styles.valorDato}>{formatearUsd(trabajo.pagado)}</Text>
                            </View>
                            <View style={estilosComunes.separador} />
                            <View style={styles.filaDato}>
                                <Text style={styles.etiquetaSaldo}>Saldo pendiente</Text>
                                <Text style={styles.valorSaldo}>{formatearUsd(saldo)}</Text>
                            </View>

                            {saldo > 0 ? (
                                <Pressable
                                    accessibilityRole="button"
                                    style={estilosComunes.botonPrimario}
                                    onPress={() => onRegistrarPago?.(trabajo.id)}
                                >
                                    <Ionicons name="cash-outline" size={20} color="#fff" />
                                    <Text style={estilosComunes.textoBotonPrimario}>Registrar pago</Text>
                                </Pressable>
                            ) : (
                                <Text style={styles.pagado}>Trabajo pagado por completo</Text>
                            )}
                        </View>
                    );
                })}

                <Text style={styles.tituloLista}>Historial de pagos</Text>
                {!cargandoPagos && !errorPagos && pagos.length === 0 ? (
                    <View style={[estilosComunes.tarjeta, styles.vacio]}>
                        <Text style={styles.vacioTexto}>
                            Aún no hay pagos individuales registrados. Los abonos anteriores a este historial
                            pueden aparecer como total pagado del trabajo, sin detalle por movimiento.
                        </Text>
                    </View>
                ) : null}
                {pagos.map((pago) => (
                    <View key={pago.id} style={[estilosComunes.tarjeta, styles.tarjetaPago]}>
                        <View style={styles.encabezadoTarjeta}>
                            <View style={styles.infoCliente}>
                                <Text style={styles.cliente}>{pago.cliente}</Text>
                                <Text style={styles.referencia}>
                                    {pago.trabajo_referencia} · {pago.descripcion}
                                </Text>
                            </View>
                            <Text style={styles.valorSaldo}>{formatearUsd(pago.monto)}</Text>
                        </View>
                        <View style={styles.filaDato}>
                            <Text style={styles.etiquetaDato}>Forma de pago</Text>
                            <Text style={styles.valorDato}>{pago.metodo}</Text>
                        </View>
                        <View style={styles.filaDato}>
                            <Text style={styles.etiquetaDato}>Fecha</Text>
                            <Text style={styles.valorDato}>
                                {new Date(pago.fecha).toLocaleDateString('es-EC', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                })}
                            </Text>
                        </View>
                        <Text style={styles.referencia}>Comprobante: {pago.referencia}</Text>
                        {pago.registrado_por ? (
                            <Text style={styles.referencia}>Registrado por: {pago.registrado_por}</Text>
                        ) : null}
                    </View>
                ))}
            </ContenedorScroll>
        </View>
    );
}

const styles = StyleSheet.create({
    pantalla: { flex: 1, backgroundColor: colores.fondo },
    resumen: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colores.primarioClaro,
        borderRadius: 16,
        padding: 16,
    },
    resumenItem: { flex: 1, gap: 6 },
    resumenEtiqueta: { fontSize: 13, color: colores.textoSuave },
    resumenValor: { fontSize: 18, fontWeight: '700', color: colores.marca },
    separador: { width: 1, height: 40, backgroundColor: colores.borde, marginHorizontal: 14 },
    tituloLista: { fontSize: 18, fontWeight: '700', color: colores.texto },
    tarjeta: { gap: 10 },
    tarjetaPago: { gap: 8 },
    encabezadoTarjeta: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    infoCliente: { flex: 1, gap: 4 },
    cliente: { fontSize: 16, fontWeight: '700', color: colores.texto },
    referencia: { fontSize: 13, color: colores.textoSuave },
    filaDato: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
    etiquetaDato: { fontSize: 14, color: colores.textoSuave },
    valorDato: { fontSize: 14, color: colores.texto },
    etiquetaSaldo: { fontSize: 15, fontWeight: '600', color: colores.texto },
    valorSaldo: { fontSize: 16, fontWeight: '700', color: colores.marca },
    pagado: { fontSize: 14, fontWeight: '600', color: colores.exito, textAlign: 'center' },
    vacio: { gap: 8 },
    estadoCarga: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
    vacioTitulo: { fontSize: 16, fontWeight: '600', color: colores.texto },
    vacioTexto: { fontSize: 14, lineHeight: 20, color: colores.textoSuave },
});
