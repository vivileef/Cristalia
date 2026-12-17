import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AvisoSincronizacion from '../components/AvisoSincronizacion';
import Boton from '../components/Boton';
import { CabeceraMarca } from '../components/cabecera';
import { ContenedorScroll } from '../components/contenedorScroll';
import { confirmarAccion } from '../utils/feedback';
import { colores } from '../theme/colores';
import { estilosComunes } from '../theme/estilosComunes';
import { fuentes } from '../theme/tipografia';
import { formatearPrecioM2 } from '../data/datosPractica';
import { normalizarTexto } from '../utils/texto';

function leerPrecioM2(valor) {
    const normalizado = valor.trim().replace(',', '.');
    if (!/^\d+(?:\.\d{1,2})?$/.test(normalizado)) return null;

    const precio = Number(normalizado);
    if (!Number.isFinite(precio) || precio <= 0 || precio > 1_000_000) return null;
    return precio;
}

export default function MaterialesScreen({
    materiales = [],
    cargando = false,
    errorCarga = '',
    onReintentar,
    onAgregarMaterial,
    onActualizarMaterial,
    onEliminarMaterial,
}) {
    const [descripcion, setDescripcion] = useState('');
    const [precio, setPrecio] = useState('');
    const [guardando, setGuardando] = useState(false);
    const [materialEditandoId, setMaterialEditandoId] = useState(null);
    const [aviso, setAviso] = useState('');
    const [avisoEsError, setAvisoEsError] = useState(false);
    const [busqueda, setBusqueda] = useState('');

    const materialesFiltrados = useMemo(() => {
        const consulta = normalizarTexto(busqueda.trim());
        return materiales.filter((material) => normalizarTexto(material.nombre).includes(consulta));
    }, [materiales, busqueda]);

    const guardar = async () => {
        if (guardando) return;
        const descripcionLimpia = descripcion.trim();
        const precioM2 = leerPrecioM2(precio);
        if (!descripcionLimpia) {
            setAviso('Escribe la descripción del material.');
            setAvisoEsError(true);
            return;
        }
        if (descripcionLimpia.length > 120) {
            setAviso('La descripción no puede superar 120 caracteres.');
            setAvisoEsError(true);
            return;
        }
        if (precioM2 === null) {
            setAviso('Ingresa un precio por m² mayor que 0, con hasta dos decimales.');
            setAvisoEsError(true);
            return;
        }

        setGuardando(true);
        setAviso('');
        setAvisoEsError(false);
        try {
            const datosMaterial = {
                descripcion: descripcionLimpia,
                precio_m2: precioM2,
            };
            if (materialEditandoId === null) {
                await onAgregarMaterial(datosMaterial);
                setAviso('Material guardado.');
            } else {
                await onActualizarMaterial(materialEditandoId, datosMaterial);
                setAviso('Material actualizado.');
            }
            setDescripcion('');
            setPrecio('');
            setMaterialEditandoId(null);
        } catch (error) {
            setAviso(
                error instanceof Error
                    ? `No se pudo guardar: ${error.message}`
                    : 'No se pudo guardar el material.',
            );
            setAvisoEsError(true);
        } finally {
            setGuardando(false);
        }
    };

    const editar = (material) => {
        setMaterialEditandoId(material.id);
        setDescripcion(material.nombre);
        setPrecio(Number(material.precioRef).toFixed(2));
        setAviso('');
        setAvisoEsError(false);
    };

    const cancelarEdicion = () => {
        setMaterialEditandoId(null);
        setDescripcion('');
        setPrecio('');
        setAviso('');
        setAvisoEsError(false);
    };

    const confirmarEliminacion = (material) => {
        if (guardando) return;
        confirmarAccion(
            'Eliminar material',
            `¿Eliminar “${material.nombre}” del catálogo? Los trabajos guardados conservarán el material anotado, pero ya no aparecerá en nuevas cotizaciones.`,
            async () => {
                setGuardando(true);
                setAviso('');
                setAvisoEsError(false);
                try {
                    await onEliminarMaterial(material.id);
                    if (String(materialEditandoId) === String(material.id)) {
                        cancelarEdicion();
                    }
                    setAviso('Material eliminado.');
                } catch (error) {
                    setAviso(
                        error instanceof Error
                            ? `No se pudo eliminar: ${error.message}`
                            : 'No se pudo eliminar el material.',
                    );
                    setAvisoEsError(true);
                } finally {
                    setGuardando(false);
                }
            },
        );
    };

    return (
        <View style={styles.pantalla}>
            <CabeceraMarca
                titulo="Materiales"
                subtitulo="Administra el catálogo y su precio por metro cuadrado."
            />
            <ContenedorScroll>
                <AvisoSincronizacion mensaje={errorCarga} onReintentar={onReintentar} />

                <View style={[estilosComunes.tarjeta, styles.formulario]}>
                    <Text style={styles.tituloSeccion}>
                        {materialEditandoId === null ? 'Registrar material' : 'Editar material'}
                    </Text>
                    <Text style={estilosComunes.etiquetaInput}>Descripción</Text>
                    <TextInput
                        accessibilityLabel="Descripción del material"
                        style={estilosComunes.input}
                        value={descripcion}
                        onChangeText={setDescripcion}
                        maxLength={120}
                        placeholder="Ej. Vidrio laminado 6 mm"
                        returnKeyType="next"
                    />

                    <Text style={estilosComunes.etiquetaInput}>Precio por m²</Text>
                    <TextInput
                        accessibilityLabel="Precio por metro cuadrado"
                        style={estilosComunes.input}
                        value={precio}
                        onChangeText={setPrecio}
                        keyboardType="decimal-pad"
                        placeholder="Ej. 42.50"
                    />

                    <Boton
                        texto={
                            guardando
                                ? 'Guardando…'
                                : materialEditandoId === null
                                  ? 'Guardar material'
                                  : 'Guardar cambios'
                        }
                        onPress={guardar}
                        deshabilitado={guardando}
                    />
                    {materialEditandoId !== null ? (
                        <Boton
                            texto="Cancelar edición"
                            variante="secundario"
                            onPress={cancelarEdicion}
                            deshabilitado={guardando}
                        />
                    ) : null}
                    {aviso ? (
                        <Text
                            accessibilityRole={avisoEsError ? 'alert' : 'text'}
                            style={[styles.aviso, avisoEsError && styles.avisoError]}
                        >
                            {aviso}
                        </Text>
                    ) : null}
                </View>

                <Text style={styles.tituloSeccion}>Catálogo guardado</Text>
                {cargando ? (
                    <View style={styles.estadoCarga}>
                        <ActivityIndicator color={colores.marca} />
                        <Text style={styles.textoSuave}>Cargando materiales…</Text>
                    </View>
                ) : null}
                {!cargando && !errorCarga && materiales.length > 0 ? (
                    <View style={styles.buscar}>
                        <Ionicons name="search" size={20} color={colores.textoSuave} />
                        <TextInput
                            accessibilityLabel="Buscar en el catálogo de materiales"
                            style={styles.buscarInput}
                            value={busqueda}
                            onChangeText={setBusqueda}
                            placeholder="Buscar material"
                            placeholderTextColor={colores.textoSuave}
                            autoCapitalize="none"
                        />
                        {busqueda ? (
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel="Limpiar búsqueda de materiales"
                                onPress={() => setBusqueda('')}
                            >
                                <Ionicons name="close-circle" size={20} color={colores.textoSuave} />
                            </Pressable>
                        ) : null}
                    </View>
                ) : null}
                {!cargando && !errorCarga && materiales.length === 0 ? (
                    <View style={estilosComunes.tarjeta}>
                        <Text style={styles.textoSuave}>Todavía no hay materiales registrados.</Text>
                    </View>
                ) : null}
                {!cargando && materiales.length > 0 && materialesFiltrados.length === 0 ? (
                    <View style={estilosComunes.tarjeta}>
                        <Text style={styles.textoSuave}>
                            No se encontraron materiales para “{busqueda.trim()}”.
                        </Text>
                    </View>
                ) : null}
                {materialesFiltrados.map((material) => (
                    <View key={String(material.id)} style={[estilosComunes.tarjeta, styles.tarjetaMaterial]}>
                        <View style={styles.datosMaterial}>
                            <Text style={styles.descripcionMaterial}>{material.nombre}</Text>
                            <Text style={styles.precioMaterial}>
                                {formatearPrecioM2(material.precioRef)} / m²
                            </Text>
                        </View>
                        <View style={styles.accionesMaterial}>
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={`Editar ${material.nombre}`}
                                disabled={guardando}
                                onPress={() => editar(material)}
                                style={[styles.botonIcono, guardando && styles.botonDeshabilitado]}
                            >
                                <Ionicons name="pencil-outline" size={20} color={colores.marca} />
                            </Pressable>
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={`Eliminar ${material.nombre}`}
                                disabled={guardando}
                                onPress={() => confirmarEliminacion(material)}
                                style={[styles.botonIcono, guardando && styles.botonDeshabilitado]}
                            >
                                <Ionicons name="trash-outline" size={20} color="#b91c1c" />
                            </Pressable>
                        </View>
                    </View>
                ))}
            </ContenedorScroll>
        </View>
    );
}

const styles = StyleSheet.create({
    pantalla: { flex: 1, backgroundColor: colores.fondo },
    formulario: { gap: 8 },
    tituloSeccion: {
        fontFamily: fuentes.bold,
        fontSize: 18,
        color: colores.texto,
        marginBottom: 4,
    },
    aviso: {
        fontFamily: fuentes.regular,
        fontSize: 14,
        color: colores.exito,
        lineHeight: 20,
    },
    avisoError: { color: '#b91c1c' },
    estadoCarga: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    textoSuave: {
        fontFamily: fuentes.regular,
        fontSize: 14,
        color: colores.textoSuave,
    },
    buscar: {
        minHeight: 50,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: colores.borde,
        borderRadius: 12,
        backgroundColor: colores.tarjeta,
    },
    buscarInput: {
        flex: 1,
        minHeight: 48,
        fontFamily: fuentes.regular,
        fontSize: 15,
        color: colores.texto,
    },
    tarjetaMaterial: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
    },
    datosMaterial: { flex: 1, gap: 4 },
    descripcionMaterial: {
        flex: 1,
        fontFamily: fuentes.semibold,
        fontSize: 15,
        color: colores.texto,
    },
    precioMaterial: {
        fontFamily: fuentes.semibold,
        fontSize: 14,
        color: colores.marca,
    },
    accionesMaterial: { flexDirection: 'row', gap: 6 },
    botonIcono: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 10,
        backgroundColor: colores.fondo,
    },
    botonDeshabilitado: { opacity: 0.45 },
});
