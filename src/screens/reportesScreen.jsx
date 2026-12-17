import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CabeceraMarca } from '../components/cabecera';
import { ContenedorScroll } from '../components/contenedorScroll';
import BadgeEstado from '../components/badgeEstado';
import { iconosNav } from '../constants/iconosFigma';
import { colores } from '../theme/colores';
import { estilosComunes } from '../theme/estilosComunes';
import { fuentes } from '../theme/tipografia';
import { formatearUsd, saldoPendiente } from '../data/datosGrupo';
import { calcularResumenTrabajos } from '../utils/resumenFinanciero';
import { normalizarTexto } from '../utils/texto';

const FILTROS_PAGO = [
    { valor: 'todos', etiqueta: 'Todos' },
    { valor: 'pendientes', etiqueta: 'Con saldo' },
    { valor: 'pagados', etiqueta: 'Pagados' },
];

export default function ReportesScreen({ trabajos }) {
    const [busqueda, setBusqueda] = useState('');
    const [filtroPago, setFiltroPago] = useState('todos');

    const trabajosFiltrados = useMemo(() => {
        const consulta = normalizarTexto(busqueda.trim());

        return trabajos.filter((trabajo) => {
            const saldo = saldoPendiente(trabajo);
            if (filtroPago === 'pendientes' && saldo <= 0) return false;
            if (filtroPago === 'pagados' && saldo > 0) return false;
            if (!consulta) return true;

            return [trabajo.cliente, trabajo.referencia, trabajo.descripcion].some((campo) =>
                normalizarTexto(campo).includes(consulta),
            );
        });
    }, [trabajos, busqueda, filtroPago]);

    const resumen = useMemo(
        () => calcularResumenTrabajos(trabajosFiltrados),
        [trabajosFiltrados],
    );

    return (
        <View style={styles.pantalla}>
            <CabeceraMarca titulo="Reportes" subtitulo="Consulta cotizado, cobrado y pendiente de todos tus trabajos." />
            <ContenedorScroll>
                <View style={styles.bloque}>
                    <Text style={styles.seccion}>Buscar y filtrar</Text>
                    <View style={styles.buscar}>
                        <Ionicons name={iconosNav.buscar} size={20} color={colores.textoSuave} />
                        <TextInput
                            accessibilityLabel="Buscar por cliente, referencia o descripción"
                            style={styles.buscarInput}
                            value={busqueda}
                            onChangeText={setBusqueda}
                            placeholder="Cliente, cotización o trabajo"
                            placeholderTextColor={colores.textoSuave}
                            autoCapitalize="none"
                        />
                        {busqueda ? (
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel="Limpiar búsqueda"
                                onPress={() => setBusqueda('')}
                            >
                                <Ionicons name="close-circle" size={20} color={colores.textoSuave} />
                            </Pressable>
                        ) : null}
                    </View>
                    <View style={styles.filaFiltros}>
                        {FILTROS_PAGO.map((filtro) => {
                            const activo = filtroPago === filtro.valor;
                            return (
                                <Pressable
                                    key={filtro.valor}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: activo }}
                                    style={[styles.filtro, activo && styles.filtroActivo]}
                                    onPress={() => setFiltroPago(filtro.valor)}
                                >
                                    <Text style={[styles.filtroTexto, activo && styles.filtroTextoActivo]}>
                                        {filtro.etiqueta}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                    <Text style={styles.hint}>
                        {resumen.filas.length} {resumen.filas.length === 1 ? 'resultado' : 'resultados'}.
                    </Text>
                </View>

                <View style={styles.bloque}>
                    <Text style={styles.seccion}>Resumen del reporte</Text>
                    <Text style={styles.sub}>Todos los períodos · Valores en USD</Text>
                    <View style={estilosComunes.tarjeta}>
                        <Fila label="Cotizado" valor={formatearUsd(resumen.cotizado)} />
                        <Fila label="Cobrado" valor={formatearUsd(resumen.cobrado)} />
                        <View style={estilosComunes.separador} />
                        <Fila label="Pendiente" valor={formatearUsd(resumen.pendiente)} fuerte />
                    </View>
                    <Text style={styles.sub}>
                        El detalle incluye todas las cotizaciones con su estado y saldo.
                    </Text>
                </View>

                <View style={styles.bloque}>
                    <Text style={styles.seccion}>Detalle por cotización</Text>
                    <Text style={styles.sub}>
                        {resumen.filas.length === 0
                            ? 'No hay trabajos que coincidan con la búsqueda y el filtro.'
                            : `${resumen.filas.length} trabajos.`}
                    </Text>
                    {resumen.filas.map((f) => (
                        <View key={f.ref} style={estilosComunes.tarjeta}>
                            <View style={styles.filaRef}>
                                <Text style={styles.ref}>{f.ref}</Text>
                                <BadgeEstado estado={f.estado} />
                            </View>
                            <Text style={styles.cliente}>{f.cliente}</Text>
                            <Fila label="Total" valor={formatearUsd(f.total)} />
                            <Fila label="Saldo" valor={formatearUsd(f.saldo)} fuerte />
                        </View>
                    ))}
                </View>
            </ContenedorScroll>
        </View>
    );
}

function Fila({ label, valor, fuerte }) {
    return (
        <View style={estilosComunes.filaDato}>
            <Text style={[styles.filaLabel, fuerte && styles.fuerte]}>{label}</Text>
            <Text style={[styles.filaValor, fuerte && styles.fuerteValor]}>{valor}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    pantalla: { flex: 1, backgroundColor: colores.fondo },
    bloque: { gap: 14 },
    seccion: { fontFamily: fuentes.regular, fontSize: 20, color: colores.texto },
    sub: { fontFamily: fuentes.regular, fontSize: 13, color: colores.textoSuave, lineHeight: 19 },
    hint: { fontFamily: fuentes.regular, fontSize: 12, color: colores.textoSuave },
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
    buscarInput: { flex: 1, minHeight: 48, fontFamily: fuentes.regular, fontSize: 15, color: colores.texto },
    filaFiltros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    filtro: {
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: colores.borde,
        borderRadius: 20,
        backgroundColor: colores.tarjeta,
    },
    filtroActivo: { borderColor: colores.primario, backgroundColor: colores.primarioClaro },
    filtroTexto: { fontFamily: fuentes.regular, fontSize: 13, color: colores.textoSuave },
    filtroTextoActivo: { fontFamily: fuentes.semibold, color: colores.marca },
    filaRef: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    ref: { fontFamily: fuentes.regular, fontSize: 13, color: colores.textoSuave },
    cliente: { fontFamily: fuentes.semibold, fontSize: 16, color: colores.texto, marginBottom: 4 },
    filaLabel: { flex: 1, fontFamily: fuentes.regular, fontSize: 15, color: colores.textoSuave },
    filaValor: { fontFamily: fuentes.regular, fontSize: 15, color: colores.texto },
    fuerte: { fontFamily: fuentes.regular, fontSize: 17, color: colores.texto },
    fuerteValor: { fontFamily: fuentes.bold, fontSize: 18, color: colores.marca },
});
