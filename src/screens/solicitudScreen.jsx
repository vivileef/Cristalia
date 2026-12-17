import { useState, useMemo, useEffect } from 'react';
import {
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colores, estadoTrabajo } from '../theme/colores';
import {
    materiales as materialesPredeterminados,
    formatearMoneda,
    formatearPrecioM2,
    siguienteEstado,
} from '../data/datosPractica';
import { saldoPendiente } from '../data/datosGrupo';
import { estilosComunes } from '../theme/estilosComunes';
import { CabeceraMarca } from '../components/cabecera';
import { ContenedorScroll } from '../components/contenedorScroll';
import { BannerCotizacion } from '../components/bannerCotizacion';
import { fuentes } from '../theme/tipografia';
import Boton from '../components/Boton';
import { abrirCamara, abrirGaleria } from '../utils/imagenes';
import { claveCliente } from '../utils/clientes';
import { fechaIsoLocal } from '../utils/resumenFinanciero';
import { normalizarTexto } from '../utils/texto';
import AvisoSincronizacion from '../components/AvisoSincronizacion';

const FILTROS = [
    { clave: 'todos', label: 'Todos' },
    { clave: 'cotizado', label: 'Cotizado' },
    { clave: 'en_proceso', label: 'En proceso' },
];

export default function SolicitudScreen({
    trabajos,
    errorSincronizacion = '',
    onReintentarSincronizacion,
    clientesGuardados = [],
    materialesDisponibles = materialesPredeterminados,
    cargandoMateriales = false,
    errorMateriales = '',
    onReintentarMateriales,
    onAgregarTrabajo,
    onActualizarTrabajo,
    onRegistrarPago,
    onIrPagos,
}) {
    const [filtro, setFiltro] = useState('todos');
    const [cliente, setCliente] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [totalManual, setTotalManual] = useState('');
    const [materialId, setMaterialId] = useState(materialesDisponibles[0]?.id ?? '');
    const [selectorMaterialAbierto, setSelectorMaterialAbierto] = useState(false);
    const [busquedaMaterial, setBusquedaMaterial] = useState('');
    const [aviso, setAviso] = useState('');
    const [avisoEsError, setAvisoEsError] = useState(false);
    const [fotoReferencia, setFotoReferencia] = useState(null);

    useEffect(() => {
        if (!materialesDisponibles.some((material) => String(material.id) === String(materialId))) {
            setMaterialId(materialesDisponibles[0]?.id ?? '');
        }
    }, [materialesDisponibles, materialId]);

    const materialSeleccionado =
        materialesDisponibles.find((material) => String(material.id) === String(materialId)) ??
        materialesDisponibles[0];

    const mostrarAviso = (mensaje, esError = false) => {
        setAviso(mensaje);
        setAvisoEsError(esError);
    };

    const lista = useMemo(() => {
        if (filtro === 'todos') return trabajos;
        return trabajos.filter((t) => t.estado === filtro);
    }, [filtro, trabajos]);

    const materialesFiltrados = useMemo(() => {
        const consulta = normalizarTexto(busquedaMaterial.trim());
        return materialesDisponibles.filter((material) =>
            normalizarTexto(material.nombre).includes(consulta),
        );
    }, [materialesDisponibles, busquedaMaterial]);

    const onGuardar = () => {
        if (!cliente.trim()) {
            mostrarAviso('Escribe el nombre del cliente.', true);
            return;
        }
        const entradaTotal = totalManual.trim();
        if (!/^\d+(?:[.,]\d{1,2})?$/.test(entradaTotal)) {
            mostrarAviso('Ingresa un monto numérico válido, con máximo dos decimales.', true);
            return;
        }
        const totalCentavos = Math.round(Number(entradaTotal.replace(',', '.')) * 100);
        if (
            !Number.isSafeInteger(totalCentavos) ||
            totalCentavos <= 0 ||
            totalCentavos > 999_999_999_999
        ) {
            mostrarAviso('El monto debe ser mayor que cero y no superar $9.999.999.999,99.', true);
            return;
        }

        const nombreCliente = cliente.trim();

        const idTrabajo = onAgregarTrabajo({
            cliente: nombreCliente,
            descripcion: descripcion.trim() || 'Trabajo de vidriería',
            material: materialSeleccionado?.nombre ?? 'Material por definir',
            total: totalCentavos / 100,
            pagado: 0,
            estado: 'cotizado',
            fecha: fechaIsoLocal(),
            ...(fotoReferencia ? { fotoReferencia } : {}),
        });

        setCliente('');
        setDescripcion('');
        setTotalManual('');
        setFotoReferencia(null);
        setFiltro('cotizado');
        onIrPagos?.(idTrabajo);
    };

    const avanzarEstado = (trabajo) => {
        const nuevo = siguienteEstado(trabajo.estado);
        if (nuevo === trabajo.estado) return;
        onActualizarTrabajo(trabajo.id, { estado: nuevo });
    };

    return (
        <View style={styles.pantalla}>
            <CabeceraMarca titulo="Solicitudes" subtitulo="Cotiza y revisa tus trabajos." />
            <ContenedorScroll>
                <AvisoSincronizacion
                    mensaje={errorSincronizacion}
                    onReintentar={onReintentarSincronizacion}
                />
                <AvisoSincronizacion
                    mensaje={errorMateriales}
                    onReintentar={onReintentarMateriales}
                />
                <View style={styles.cotizacionUnificada}>
                    <BannerCotizacion variante="encabezado" />
                    <View style={styles.formularioCuerpo}>
                        <Text style={styles.formTitulo}>Nueva cotización</Text>
                <Text style={estilosComunes.etiquetaInput}>Cliente</Text>
                <TextInput
                    accessibilityLabel="Nombre del cliente"
                    testID="solicitud-cliente"
                    style={estilosComunes.input}
                    value={cliente}
                    onChangeText={setCliente}
                    editable
                    autoCapitalize="words"
                    autoCorrect={false}
                    autoComplete="name"
                    placeholder="Escribe el nombre del cliente"
                    placeholderTextColor={colores.textoSuave}
                    returnKeyType="next"
                />
                {clientesGuardados.length > 0 ? (
                    <View style={styles.clientesGuardados}>
                        <Text style={styles.clientesGuardadosTitulo}>Clientes guardados</Text>
                        <View style={styles.filaClientes}>
                            {clientesGuardados.map((nombre) => (
                                <TouchableOpacity
                                    key={claveCliente(nombre)}
                                    activeOpacity={0.7}
                                    style={[
                                        styles.chipCliente,
                                        claveCliente(cliente) === claveCliente(nombre) && styles.chipClienteActivo,
                                    ]}
                                    onPress={() => setCliente(nombre)}
                                >
                                    <Text
                                        style={[
                                            styles.chipClienteTexto,
                                            claveCliente(cliente) === claveCliente(nombre) && styles.chipClienteTextoActivo,
                                        ]}
                                    >
                                        {nombre}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                ) : null}

                <Text style={estilosComunes.etiquetaInput}>Descripción (opcional)</Text>
                <TextInput style={estilosComunes.input} value={descripcion} onChangeText={setDescripcion} placeholder="Ej. Ventana" />

                <Text style={estilosComunes.etiquetaInput}>Foto (opcional)</Text>
                {fotoReferencia ? (
                    <View style={styles.contenedorFoto}>
                        <Image source={{ uri: fotoReferencia }} style={styles.vistaPrevia} accessibilityLabel="Vista previa de la foto" />
                        <TouchableOpacity activeOpacity={0.7} onPress={() => setFotoReferencia(null)}>
                            <Text style={styles.quitarFoto}>Quitar foto</Text>
                        </TouchableOpacity>
                    </View>
                ) : null}
                <View style={styles.filaBotonesFoto}>
                    <View style={styles.colBoton}>
                        <Boton
                            texto="Galería"
                            variante="secundario"
                            onPress={async () => {
                                const uri = await abrirGaleria();
                                if (uri) setFotoReferencia(uri);
                            }}
                        />
                    </View>
                    <View style={styles.colBoton}>
                        <Boton
                            texto="Cámara"
                            variante="secundario"
                            onPress={async () => {
                                const uri = await abrirCamara();
                                if (uri) setFotoReferencia(uri);
                            }}
                        />
                    </View>
                </View>
                <View style={styles.campoTotal}>
                    <Text style={estilosComunes.etiquetaInput}>Monto total de la cotización (USD)</Text>
                    <TextInput
                        accessibilityLabel="Monto total de la cotización en dólares"
                        style={estilosComunes.input}
                        value={totalManual}
                        onChangeText={(valor) => {
                            setTotalManual(valor);
                            if (avisoEsError) mostrarAviso('');
                        }}
                        keyboardType="decimal-pad"
                        maxLength={14}
                        placeholder="Ej. 250.00"
                    />
                </View>

                <Text style={estilosComunes.etiquetaInput}>Material</Text>
                <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: selectorMaterialAbierto }}
                    disabled={cargandoMateriales || materialesDisponibles.length === 0}
                    style={[
                        styles.selectorMaterial,
                        (cargandoMateriales || materialesDisponibles.length === 0) &&
                            styles.selectorMaterialDeshabilitado,
                    ]}
                    onPress={() => {
                        if (selectorMaterialAbierto) setBusquedaMaterial('');
                        setSelectorMaterialAbierto((abierto) => !abierto);
                    }}
                >
                    <View style={styles.selectorMaterialTexto}>
                        <Text style={styles.nombreMaterialSeleccionado}>
                            {cargandoMateriales
                                ? 'Cargando materiales…'
                                : materialSeleccionado?.nombre ?? 'Selecciona un material'}
                        </Text>
                            {!cargandoMateriales && materialSeleccionado ? (
                            <Text style={styles.precioMaterialSeleccionado}>
                                    {formatearPrecioM2(materialSeleccionado.precioRef)} / m²
                            </Text>
                        ) : null}
                    </View>
                    <Ionicons
                        name={selectorMaterialAbierto ? 'chevron-up' : 'chevron-down'}
                        size={20}
                        color={colores.textoSuave}
                    />
                </Pressable>
                {selectorMaterialAbierto && !cargandoMateriales ? (
                    <View style={styles.listaMateriales}>
                        <View style={styles.buscarMaterial}>
                            <Ionicons name="search" size={18} color={colores.textoSuave} />
                            <TextInput
                                accessibilityLabel="Buscar material"
                                style={styles.entradaBusquedaMaterial}
                                value={busquedaMaterial}
                                onChangeText={setBusquedaMaterial}
                                placeholder="Buscar material"
                                placeholderTextColor={colores.textoSuave}
                                autoCapitalize="none"
                                returnKeyType="search"
                            />
                            {busquedaMaterial ? (
                                <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel="Limpiar búsqueda de materiales"
                                    onPress={() => setBusquedaMaterial('')}
                                >
                                    <Ionicons name="close-circle" size={19} color={colores.textoSuave} />
                                </Pressable>
                            ) : null}
                        </View>
                        <ScrollView
                            nestedScrollEnabled
                            keyboardShouldPersistTaps="handled"
                            style={styles.opcionesMaterial}
                        >
                            {materialesFiltrados.map((material, indice) => {
                                const seleccionado = String(material.id) === String(materialId);
                                return (
                                    <Pressable
                                        key={String(material.id)}
                                        accessibilityRole="button"
                                        accessibilityState={{ selected: seleccionado }}
                                        style={[
                                            styles.opcionMaterial,
                                            seleccionado && styles.opcionMaterialActiva,
                                            indice === materialesFiltrados.length - 1 &&
                                                styles.ultimaOpcionMaterial,
                                        ]}
                                        onPress={() => {
                                            setMaterialId(material.id);
                                            setSelectorMaterialAbierto(false);
                                            setBusquedaMaterial('');
                                        }}
                                    >
                                        <Text style={styles.opcionTexto}>{material.nombre}</Text>
                                        <Text style={styles.precioOpcion}>
                                            {formatearPrecioM2(material.precioRef)} / m²
                                        </Text>
                                    </Pressable>
                                );
                            })}
                            {materialesFiltrados.length === 0 ? (
                                <Text style={styles.sinMateriales}>
                                    No hay materiales que coincidan con la búsqueda.
                                </Text>
                            ) : null}
                        </ScrollView>
                    </View>
                ) : null}

                <View style={styles.filaBotones}>
                    <View style={styles.colBoton}>
                        <Boton texto="Guardar" onPress={onGuardar} />
                    </View>
                </View>
                {aviso ? (
                    <Text
                        accessibilityRole={avisoEsError ? 'alert' : 'text'}
                        style={[styles.aviso, avisoEsError && styles.avisoError]}
                    >
                        {aviso}
                    </Text>
                ) : null}
                    </View>
                </View>

            <View style={styles.filaFiltros}>
                {FILTROS.map(({ clave, label }) => (
                    <TouchableOpacity
                        key={clave}
                        activeOpacity={0.7}
                        style={[styles.chip, filtro === clave && styles.chipActivo]}
                        onPress={() => setFiltro(clave)}
                    >
                        <Text style={[styles.chipTexto, filtro === clave && styles.chipTextoActivo]}>{label}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            {lista.map((t) => (
                <TarjetaTrabajo
                    key={t.id}
                    trabajo={t}
                    onAvanzar={() => avanzarEstado(t)}
                    onPago={() => onRegistrarPago?.(t.id)}
                />
            ))}
            </ContenedorScroll>
        </View>
    );
}

function TarjetaTrabajo({ trabajo: t, onAvanzar, onPago }) {
    const est = estadoTrabajo[t.estado];
    const pendiente = saldoPendiente(t);
    const puedeAvanzar = t.estado !== 'cobrado';
    const sig = puedeAvanzar ? estadoTrabajo[siguienteEstado(t.estado)] : null;

    return (
        <View style={estilosComunes.tarjeta}>
            <Text style={styles.cliente}>{t.cliente}</Text>
            <Text style={styles.desc}>{t.descripcion}</Text>
            <Text style={styles.material}>{t.material || t.vidrio || 'Material por definir'}</Text>
            {t.fotoReferencia ? (
                <Image source={{ uri: t.fotoReferencia }} style={styles.fotoTrabajo} accessibilityLabel="Foto del trabajo" />
            ) : null}
            <View style={[styles.badge, { backgroundColor: est.fondo, alignSelf: 'flex-start' }]}>
                <Text style={[styles.badgeTexto, { color: est.color }]}>{est.etiqueta}</Text>
            </View>
            <Text style={styles.montos}>
                Total {formatearMoneda(t.total)} · Saldo {formatearMoneda(pendiente)}
            </Text>

            <View style={styles.filaBotones}>
                {puedeAvanzar && sig ? (
                    <View style={styles.colBoton}>
                        <Boton texto={`→ ${sig.etiqueta}`} variante="secundario" onPress={onAvanzar} />
                    </View>
                ) : null}
                {pendiente > 0 ? (
                    <View style={styles.colBoton}>
                        <Boton texto="Registrar pago" onPress={onPago} />
                    </View>
                ) : null}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    pantalla: { flex: 1, backgroundColor: colores.fondo },
    cotizacionUnificada: {
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colores.borde,
        overflow: 'hidden',
        backgroundColor: colores.tarjeta,
    },
    formularioCuerpo: {
        padding: 18,
        backgroundColor: colores.tarjeta,
    },
    formTitulo: {
        fontFamily: fuentes.bold,
        fontSize: 16,
        marginBottom: 8,
        color: colores.texto,
    },
    campoTotal: { width: '100%' },
    selectorMaterial: {
        minHeight: 54,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 14,
        paddingVertical: 10,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: colores.borde,
        borderRadius: 12,
        backgroundColor: colores.tarjeta,
    },
    selectorMaterialDeshabilitado: { opacity: 0.6 },
    selectorMaterialTexto: { flex: 1, gap: 3 },
    nombreMaterialSeleccionado: {
        fontSize: 14,
        fontWeight: '600',
        color: colores.texto,
    },
    precioMaterialSeleccionado: {
        fontSize: 12,
        color: colores.textoSuave,
    },
    listaMateriales: {
        maxHeight: 290,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: colores.borde,
        borderRadius: 12,
        backgroundColor: colores.tarjeta,
        overflow: 'hidden',
    },
    buscarMaterial: {
        minHeight: 48,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 12,
        borderBottomWidth: 1,
        borderBottomColor: colores.borde,
    },
    entradaBusquedaMaterial: {
        flex: 1,
        minHeight: 46,
        fontSize: 14,
        color: colores.texto,
    },
    opcionesMaterial: { maxHeight: 238 },
    opcionMaterial: {
        minHeight: 52,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: colores.borde,
        backgroundColor: colores.tarjeta,
    },
    opcionMaterialActiva: {
        backgroundColor: colores.primarioClaro,
    },
    ultimaOpcionMaterial: { borderBottomWidth: 0 },
    opcionTexto: {
        flex: 1,
        fontSize: 13,
        color: colores.texto,
    },
    precioOpcion: {
        flexShrink: 0,
        fontSize: 11,
        color: colores.textoSuave,
    },
    sinMateriales: {
        padding: 14,
        fontSize: 13,
        color: colores.textoSuave,
        textAlign: 'center',
    },
    aviso: {
        fontSize: 14,
        color: colores.exito,
        marginTop: 8,
        marginHorizontal: 4,
        lineHeight: 20,
    },
    avisoError: {
        color: '#b91c1c',
    },
    filaBotones: {
        flexDirection: 'row',
        marginTop: 4,
    },
    colBoton: {
        flex: 1,
        marginHorizontal: 4,
        minWidth: 120,
    },
    filaFiltros: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginVertical: 8,
    },
    chip: {
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 20,
        backgroundColor: colores.tarjeta,
        borderWidth: 1,
        borderColor: colores.borde,
        marginRight: 8,
        marginBottom: 8,
    },
    chipActivo: {
        backgroundColor: colores.primarioClaro,
        borderColor: colores.primario,
    },
    chipTexto: {
        fontSize: 13,
        color: colores.textoSuave,
    },
    chipTextoActivo: {
        color: colores.primarioOscuro,
        fontWeight: '700',
    },
    clientesGuardados: {
        marginBottom: 12,
    },
    clientesGuardadosTitulo: {
        fontSize: 12,
        fontWeight: '600',
        color: colores.textoSuave,
        marginBottom: 6,
    },
    filaClientes: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    chipCliente: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 16,
        backgroundColor: colores.fondo,
        borderWidth: 1,
        borderColor: colores.borde,
        marginRight: 8,
        marginBottom: 8,
    },
    chipClienteActivo: {
        backgroundColor: colores.primarioClaro,
        borderColor: colores.primario,
    },
    chipClienteTexto: {
        fontSize: 13,
        color: colores.texto,
    },
    chipClienteTextoActivo: {
        color: colores.primarioOscuro,
        fontWeight: '700',
    },
    cliente: {
        fontSize: 16,
        fontWeight: '700',
        color: colores.texto,
    },
    desc: {
        fontSize: 14,
        color: colores.textoSuave,
        marginTop: 4,
    },
    material: {
        fontSize: 13,
        color: colores.primarioOscuro,
        marginTop: 4,
    },
    contenedorFoto: {
        marginBottom: 8,
    },
    vistaPrevia: {
        width: '100%',
        height: 160,
        borderRadius: 10,
        backgroundColor: colores.borde,
    },
    quitarFoto: {
        fontSize: 14,
        color: colores.advertencia,
        marginTop: 6,
        fontWeight: '600',
    },
    filaBotonesFoto: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 8,
    },
    fotoTrabajo: {
        width: '100%',
        height: 120,
        borderRadius: 8,
        marginTop: 8,
        backgroundColor: colores.borde,
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        marginTop: 8,
    },
    badgeTexto: {
        fontSize: 11,
        fontWeight: '700',
    },
    montos: {
        fontSize: 14,
        fontWeight: '600',
        marginTop: 8,
        color: colores.texto,
    },
});
