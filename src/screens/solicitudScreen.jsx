import { useState, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Image } from 'react-native';
import { colores, estadoTrabajo } from '../theme/colores';
import { siguienteEstado } from '../data/datosPractica';
import { formatearUsd, saldoPendiente } from '../data/datosGrupo';
import { estilosComunes } from '../theme/estilosComunes';
import { CabeceraMarca } from '../components/cabecera';
import { ContenedorScroll } from '../components/contenedorScroll';
import { BannerCotizacion } from '../components/bannerCotizacion';
import { fuentes } from '../theme/tipografia';
import Boton from '../components/Boton';
import { abrirCamara, abrirGaleria } from '../utils/imagenes';
import { formatearCoordenadas, formatearPrecision, obtenerUbicacionActual } from '../utils/ubicacion';
import { notificarSolicitudRegistrada } from '../utils/notificaciones';
import { claveCliente } from '../utils/clientes';
import { fechaIsoLocal } from '../utils/resumenFinanciero';
import { parsearImporte, redondearDinero } from '../utils/importe';

const FILTROS = [
    { clave: 'todos', label: 'Todos' },
    { clave: 'cotizado', label: 'Cotizado' },
    { clave: 'en_proceso', label: 'En proceso' },
];

export default function SolicitudScreen({
    trabajos,
    clientesGuardados = [],
    onAgregarTrabajo,
    onActualizarTrabajo,
    onAbrirPractica,
}) {
    const scrollRef = useRef(null);
    const [filtro, setFiltro] = useState('todos');
    const [editandoId, setEditandoId] = useState(null);
    const [cliente, setCliente] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [nombreMaterial, setNombreMaterial] = useState('');
    const [costoMaterial, setCostoMaterial] = useState('');
    const [materialesCotizacion, setMaterialesCotizacion] = useState([]);
    const [manoObra, setManoObra] = useState('0');
    const [aviso, setAviso] = useState('');
    const [fotoReferencia, setFotoReferencia] = useState(null);
    const [ubicacionSitio, setUbicacionSitio] = useState(null);
    const [leyendoUbicacion, setLeyendoUbicacion] = useState(false);

    const lista = useMemo(() => {
        if (filtro === 'todos') return trabajos;
        return trabajos.filter((t) => t.estado === filtro);
    }, [filtro, trabajos]);

    const subtotalMateriales = redondearDinero(
        materialesCotizacion.reduce((subtotal, material) => subtotal + material.costo, 0),
    );
    const manoObraTotal = parsearImporte(manoObra);
    const totalCotizacion = redondearDinero(subtotalMateriales + (manoObraTotal ?? 0));

    const agregarMaterial = () => {
        const nombre = nombreMaterial.trim();
        const costo = parsearImporte(costoMaterial);
        if (!nombre) {
            setAviso('Escribe el nombre del material.');
            return;
        }
        if (costo === null || costo <= 0) {
            setAviso('Ingresa un costo válido mayor que cero para el material.');
            return;
        }
        setMaterialesCotizacion((prev) => [
            ...prev,
            { id: `${Date.now()}-${prev.length}`, nombre, costo },
        ]);
        setNombreMaterial('');
        setCostoMaterial('');
        setAviso('');
    };

    const limpiarFormulario = () => {
        setEditandoId(null);
        setCliente('');
        setDescripcion('');
        setNombreMaterial('');
        setCostoMaterial('');
        setMaterialesCotizacion([]);
        setManoObra('0');
        setFotoReferencia(null);
        setUbicacionSitio(null);
    };

    const editarTrabajo = (trabajo) => {
        const manoObraExistente = Number(trabajo.manoObra) || 0;
        const costoMaterialesExistente = Number.isFinite(Number(trabajo.costoMateriales))
            ? Number(trabajo.costoMateriales)
            : Math.max(0, Number(trabajo.total) - manoObraExistente);
        const materialesExistentes =
            Array.isArray(trabajo.materiales) && trabajo.materiales.length > 0
                ? trabajo.materiales.map((material, index) => ({
                      id: `${trabajo.id}-${index}`,
                      nombre: material.nombre,
                      costo: parsearImporte(material.costo) ?? 0,
                  }))
                : [
                      {
                          id: `${trabajo.id}-material`,
                          nombre: trabajo.material || trabajo.vidrio || trabajo.perfil || 'Material existente',
                          costo: redondearDinero(costoMaterialesExistente),
                      },
                  ];

        setEditandoId(trabajo.id);
        setCliente(trabajo.cliente || '');
        setDescripcion(trabajo.descripcion || '');
        setNombreMaterial('');
        setCostoMaterial('');
        setMaterialesCotizacion(materialesExistentes);
        setManoObra(String(manoObraExistente).replace('.', ','));
        setFotoReferencia(trabajo.fotoReferencia ?? null);
        setUbicacionSitio(trabajo.ubicacion ?? null);
        setAviso(`Editando ${trabajo.referencia || 'solicitud'}.`);
        scrollRef.current?.scrollTo({ y: 0, animated: true });
    };

    const onGuardar = async () => {
        if (!cliente.trim()) {
            setAviso('Escribe el nombre del cliente.');
            return;
        }
        if (materialesCotizacion.length === 0) {
            setAviso('Agrega al menos un material con su costo.');
            return;
        }
        if (manoObraTotal === null) {
            setAviso('Ingresa un costo válido para la mano de obra.');
            return;
        }

        const nombreCliente = cliente.trim();
        const materiales = materialesCotizacion.map(({ nombre, costo }) => ({ nombre, costo }));
        const total = redondearDinero(subtotalMateriales + manoObraTotal);

        if (editandoId) {
            const trabajoActual = trabajos.find((trabajo) => trabajo.id === editandoId);
            if (!trabajoActual) {
                setAviso('No se encontró la solicitud que intentas editar.');
                limpiarFormulario();
                return;
            }
            const pagado = Number(trabajoActual.pagado) || 0;
            if (total < pagado) {
                setAviso(`El nuevo total no puede ser menor a lo ya pagado (${formatearUsd(pagado)}).`);
                return;
            }
            const estado =
                total === pagado
                    ? 'cobrado'
                    : trabajoActual.estado === 'cobrado'
                      ? 'aprobado'
                      : trabajoActual.estado;
            const fecha = new Date().toLocaleDateString('es-EC', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
            });
            try {
                onActualizarTrabajo(editandoId, {
                    cliente: nombreCliente,
                    descripcion: descripcion.trim() || 'Trabajo de vidriería',
                    material: materiales.map((material) => material.nombre).join(', '),
                    materiales,
                    costoMateriales: subtotalMateriales,
                    manoObra: manoObraTotal,
                    total,
                    estado,
                    fotoReferencia,
                    ubicacion: ubicacionSitio,
                    historial: [
                        {
                            id: `${Date.now()}-edit`,
                            fecha,
                            titulo: 'Solicitud actualizada',
                            detalle: `Nuevo total: ${formatearUsd(total)}.`,
                        },
                        ...(trabajoActual.historial ?? []),
                    ],
                });
            } catch {
                setAviso('No se pudieron guardar los cambios de la solicitud.');
                return;
            }
            limpiarFormulario();
            setFiltro('todos');
            setAviso(`Cambios guardados. Nuevo total: ${formatearUsd(total)}.`);
            return;
        }

        try {
            onAgregarTrabajo({
                id: String(Date.now()),
                cliente: nombreCliente,
                descripcion: descripcion.trim() || 'Trabajo de vidriería',
                material: materiales.map((material) => material.nombre).join(', '),
                materiales,
                costoMateriales: subtotalMateriales,
                manoObra: manoObraTotal,
                total,
                pagado: 0,
                estado: 'cotizado',
                fecha: fechaIsoLocal(),
                ...(fotoReferencia ? { fotoReferencia } : {}),
                ...(ubicacionSitio ? { ubicacion: ubicacionSitio } : {}),
            });
        } catch {
            setAviso('No se pudo guardar la cotización.');
            return;
        }

        limpiarFormulario();
        setFiltro('cotizado');
        setAviso(`Guardado: cotización de ${formatearUsd(total)} para ${nombreCliente}.`);

        try {
            await notificarSolicitudRegistrada(nombreCliente);
        } catch {
            setAviso(`Cotización guardada por ${formatearUsd(total)}; no se pudo programar el aviso local.`);
        }
    };

    const avanzarEstado = (trabajo) => {
        const nuevo = siguienteEstado(trabajo.estado);
        if (nuevo === trabajo.estado) return;
        onActualizarTrabajo(trabajo.id, { estado: nuevo });
    };

    const registrarPago = (trabajo, montoIngresado) => {
        const pendiente = saldoPendiente(trabajo);
        if (pendiente <= 0) {
            setAviso('Este trabajo ya está pagado.');
            return false;
        }
        const monto = parsearImporte(montoIngresado);
        if (monto === null || monto <= 0) {
            setAviso('Ingresa un pago válido mayor que cero.');
            return false;
        }
        if (monto > pendiente) {
            setAviso(`El pago no puede superar el saldo de ${formatearUsd(pendiente)}.`);
            return false;
        }
        const pagado = redondearDinero((Number(trabajo.pagado) || 0) + monto);
        const saldo = saldoPendiente({ ...trabajo, pagado });
        const estado = saldo === 0 ? 'cobrado' : trabajo.estado === 'cotizado' ? 'aprobado' : trabajo.estado;
        const fecha = new Date().toLocaleDateString('es-EC', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
        const historial = [
            {
                id: String(Date.now()),
                fecha,
                titulo: `Pago recibido · ${formatearUsd(monto)}`,
                detalle: `Saldo pendiente: ${formatearUsd(saldo)}.`,
            },
            ...(trabajo.historial ?? []),
        ];
        onActualizarTrabajo(trabajo.id, {
            pagado,
            estado,
            historial,
        });
        setFiltro('todos');
        setAviso(`Pago de ${formatearUsd(monto)} registrado. Saldo pendiente: ${formatearUsd(saldo)}.`);
        return true;
    };

    return (
        <View style={styles.pantalla}>
            <CabeceraMarca titulo="Solicitudes" subtitulo="Cotiza y revisa tus trabajos." />
            <ContenedorScroll scrollRef={scrollRef}>
                <View style={styles.cotizacionUnificada}>
                    <BannerCotizacion variante="encabezado" />
                    <View style={styles.formularioCuerpo}>
                        <Text style={styles.formTitulo}>
                            {editandoId ? 'Editar solicitud' : 'Nueva cotización'}
                        </Text>
                <Text style={estilosComunes.etiquetaInput}>Cliente</Text>
                <TextInput style={estilosComunes.input} value={cliente} onChangeText={setCliente} placeholder="Nombre" />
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

                <Text style={estilosComunes.etiquetaInput}>Foto y sensores (opcional)</Text>
                {fotoReferencia ? (
                    <View style={styles.contenedorFoto}>
                        <Image source={{ uri: fotoReferencia }} style={styles.vistaPrevia} accessibilityLabel="Vista previa de la foto" />
                        <TouchableOpacity activeOpacity={0.7} onPress={() => setFotoReferencia(null)}>
                            <Text style={styles.quitarFoto}>Quitar foto</Text>
                        </TouchableOpacity>
                    </View>
                ) : null}
                {ubicacionSitio ? (
                    <View style={styles.cajaUbicacion}>
                        <Text style={styles.textoUbicacion}>{formatearCoordenadas(ubicacionSitio)}</Text>
                        <Text style={styles.subUbicacion}>{formatearPrecision(ubicacionSitio)}</Text>
                        <TouchableOpacity activeOpacity={0.7} onPress={() => setUbicacionSitio(null)}>
                            <Text style={styles.quitarFoto}>Quitar ubicación</Text>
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
                <View style={styles.filaBotonesFoto}>
                    <View style={styles.colBoton}>
                        <Boton
                            texto={leyendoUbicacion ? 'GPS…' : 'GPS'}
                            variante="secundario"
                            deshabilitado={leyendoUbicacion}
                            onPress={async () => {
                                setLeyendoUbicacion(true);
                                const punto = await obtenerUbicacionActual();
                                setLeyendoUbicacion(false);
                                if (punto) {
                                    setUbicacionSitio(punto);
                                    setAviso(`Ubicación registrada: ${formatearCoordenadas(punto)}`);
                                }
                            }}
                        />
                    </View>
                    <View style={styles.colBoton}>
                        <Boton
                            texto="Acelerómetro"
                            variante="secundario"
                            onPress={() => onAbrirPractica?.('acelerometro')}
                        />
                    </View>
                </View>

                <Text style={estilosComunes.etiquetaInput}>Materiales</Text>
                <Text style={styles.ayudaMaterial}>Agrega cada material y su costo total.</Text>
                <TextInput
                    style={estilosComunes.input}
                    value={nombreMaterial}
                    onChangeText={setNombreMaterial}
                    placeholder="Nombre del material"
                />
                <View style={styles.filaAgregarMaterial}>
                    <TextInput
                        style={[estilosComunes.input, styles.entradaCosto]}
                        value={costoMaterial}
                        onChangeText={setCostoMaterial}
                        keyboardType="decimal-pad"
                        placeholder="Costo (USD)"
                    />
                    <Boton texto="Agregar material" variante="secundario" onPress={agregarMaterial} />
                </View>
                {materialesCotizacion.map((material) => (
                    <View key={material.id} style={styles.filaMaterial}>
                        <View style={styles.infoMaterial}>
                            <Text style={styles.nombreMaterial}>{material.nombre}</Text>
                            <Text style={styles.costoMaterial}>{formatearUsd(material.costo)}</Text>
                        </View>
                        <TouchableOpacity
                            activeOpacity={0.7}
                            onPress={() =>
                                setMaterialesCotizacion((prev) => prev.filter((item) => item.id !== material.id))
                            }
                            accessibilityRole="button"
                            accessibilityLabel={`Quitar ${material.nombre}`}
                        >
                            <Text style={styles.quitarMaterial}>Quitar</Text>
                        </TouchableOpacity>
                    </View>
                ))}

                <Text style={estilosComunes.etiquetaInput}>Mano de obra (USD)</Text>
                <TextInput
                    style={estilosComunes.input}
                    value={manoObra}
                    onChangeText={setManoObra}
                    keyboardType="decimal-pad"
                    placeholder="0,00"
                />
                {manoObraTotal === null ? (
                    <Text style={styles.errorImporte}>Ingresa un monto válido, por ejemplo 25,50.</Text>
                ) : null}
                <View style={styles.resumenCotizacion}>
                    <FilaImporte label="Materiales" valor={formatearUsd(subtotalMateriales)} />
                    <FilaImporte label="Mano de obra" valor={formatearUsd(manoObraTotal ?? 0)} />
                    <View style={estilosComunes.separador} />
                    <FilaImporte label="Total cotización" valor={formatearUsd(totalCotizacion)} fuerte />
                </View>

                {aviso ? <Text style={styles.aviso}>{aviso}</Text> : null}

                <View style={styles.filaBotones}>
                    <View style={styles.colBoton}>
                        <Boton texto={editandoId ? 'Guardar cambios' : 'Guardar cotización'} onPress={onGuardar} />
                    </View>
                    {editandoId ? (
                        <View style={styles.colBoton}>
                            <Boton
                                texto="Cancelar edición"
                                variante="secundario"
                                onPress={() => {
                                    limpiarFormulario();
                                    setAviso('');
                                }}
                            />
                        </View>
                    ) : null}
                </View>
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
                    onEditar={() => editarTrabajo(t)}
                    onAvanzar={() => avanzarEstado(t)}
                    onPago={(monto) => registrarPago(t, monto)}
                />
            ))}
            </ContenedorScroll>
        </View>
    );
}

function TarjetaTrabajo({ trabajo: t, onEditar, onAvanzar, onPago }) {
    const [montoPago, setMontoPago] = useState('');
    const [errorPago, setErrorPago] = useState('');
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
            {t.ubicacion ? (
                <Text style={styles.ubicacionTrabajo}>Sitio: {formatearCoordenadas(t.ubicacion)}</Text>
            ) : null}
            <View style={[styles.badge, { backgroundColor: est.fondo, alignSelf: 'flex-start' }]}>
                <Text style={[styles.badgeTexto, { color: est.color }]}>{est.etiqueta}</Text>
            </View>
            <Text style={styles.montos}>
                Total {formatearUsd(t.total)} · Saldo {formatearUsd(pendiente)}
            </Text>

            <View style={styles.filaBotones}>
                <View style={styles.colBoton}>
                    <Boton texto="Editar solicitud" variante="secundario" onPress={onEditar} />
                </View>
                {puedeAvanzar && sig ? (
                    <View style={styles.colBoton}>
                        <Boton texto={`→ ${sig.etiqueta}`} variante="secundario" onPress={onAvanzar} />
                    </View>
                ) : null}
            </View>
            {pendiente > 0 ? (
                <View style={styles.bloquePago}>
                    <Text style={styles.saldoPago}>Saldo por cobrar: {formatearUsd(pendiente)}</Text>
                    <View style={styles.filaPago}>
                        <TextInput
                            style={styles.entradaPago}
                            value={montoPago}
                            onChangeText={(valor) => {
                                setMontoPago(valor);
                                setErrorPago('');
                            }}
                            keyboardType="decimal-pad"
                            placeholder={`Abono (máx. ${formatearUsd(pendiente)})`}
                        />
                        <View style={styles.botonPago}>
                            <Boton
                                texto="Registrar pago"
                                onPress={() => {
                                    const monto = parsearImporte(montoPago);
                                    if (monto === null || monto <= 0) {
                                        setErrorPago('Ingresa un monto mayor que cero.');
                                        return;
                                    }
                                    if (monto > pendiente) {
                                        setErrorPago(`No puede superar ${formatearUsd(pendiente)}.`);
                                        return;
                                    }
                                    if (onPago(montoPago)) {
                                        setMontoPago('');
                                        setErrorPago('');
                                    }
                                }}
                            />
                        </View>
                    </View>
                    {errorPago ? <Text style={styles.errorPago}>{errorPago}</Text> : null}
                </View>
            ) : null}
        </View>
    );
}

function FilaImporte({ label, valor, fuerte }) {
    return (
        <View style={estilosComunes.filaDato}>
            <Text style={[styles.importeLabel, fuerte && styles.importeFuerte]}>{label}</Text>
            <Text style={[styles.importeValor, fuerte && styles.importeValorFuerte]}>{valor}</Text>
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
    ayudaMaterial: {
        fontSize: 13,
        color: colores.textoSuave,
        marginBottom: 8,
    },
    filaAgregarMaterial: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 8,
        marginBottom: 8,
    },
    entradaCosto: {
        flex: 1,
    },
    filaMaterial: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        padding: 12,
        marginBottom: 8,
        backgroundColor: colores.fondo,
        borderRadius: 10,
    },
    infoMaterial: {
        flex: 1,
        gap: 4,
    },
    nombreMaterial: {
        fontSize: 14,
        fontWeight: '600',
        color: colores.texto,
    },
    costoMaterial: {
        fontSize: 13,
        color: colores.textoSuave,
    },
    quitarMaterial: {
        color: colores.advertencia,
        fontSize: 13,
        fontWeight: '600',
    },
    resumenCotizacion: {
        gap: 8,
        padding: 14,
        marginVertical: 12,
        borderRadius: 12,
        backgroundColor: colores.fondo,
    },
    importeLabel: {
        flex: 1,
        fontSize: 14,
        color: colores.textoSuave,
    },
    importeValor: {
        fontSize: 14,
        color: colores.texto,
    },
    importeFuerte: {
        fontSize: 16,
        fontWeight: '700',
        color: colores.texto,
    },
    importeValorFuerte: {
        fontSize: 17,
        fontWeight: '700',
        color: colores.marca,
    },
    errorImporte: {
        color: colores.advertencia,
        fontSize: 13,
        marginTop: 6,
    },
    bloquePago: {
        gap: 8,
        marginTop: 12,
    },
    saldoPago: {
        fontSize: 13,
        color: colores.textoSuave,
    },
    filaPago: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    entradaPago: {
        flex: 1,
        minHeight: 48,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: colores.borde,
        borderRadius: 10,
        backgroundColor: colores.tarjeta,
        color: colores.texto,
        fontSize: 14,
    },
    botonPago: {
        flex: 1,
    },
    errorPago: {
        fontSize: 12,
        color: colores.advertencia,
    },
    aviso: {
        fontSize: 14,
        color: colores.primarioOscuro,
        backgroundColor: colores.primarioClaro,
        padding: 10,
        borderRadius: 8,
        marginBottom: 8,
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
    cajaUbicacion: {
        backgroundColor: colores.fondo,
        borderRadius: 8,
        padding: 10,
        borderWidth: 1,
        borderColor: colores.borde,
        marginBottom: 8,
    },
    textoUbicacion: {
        fontSize: 14,
        fontWeight: '600',
        color: colores.texto,
        fontVariant: ['tabular-nums'],
    },
    subUbicacion: {
        fontSize: 12,
        color: colores.textoSuave,
        marginTop: 4,
    },
    ubicacionTrabajo: {
        fontSize: 12,
        color: colores.textoSuave,
        marginTop: 6,
        fontVariant: ['tabular-nums'],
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
