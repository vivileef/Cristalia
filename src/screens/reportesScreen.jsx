import { useMemo, useState } from 'react';
import { Alert, Platform, Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CabeceraMarca } from '../components/cabecera';
import { ContenedorScroll } from '../components/contenedorScroll';
import BadgeEstado from '../components/badgeEstado';
import { iconosNav } from '../constants/iconosFigma';
import { colores } from '../theme/colores';
import { estilosComunes } from '../theme/estilosComunes';
import { fuentes } from '../theme/tipografia';
import { formatearUsd } from '../data/datosGrupo';
import {
    calcularResumenTrabajos,
    esFechaIso,
    formatearFechaCorta,
    formatearRangoPeriodo,
    periodoReportePorDefecto,
} from '../utils/resumenFinanciero';

export default function ReportesScreen({ trabajos }) {
    const periodoInicial = useMemo(() => periodoReportePorDefecto(), []);
    const [desdeIso, setDesdeIso] = useState(periodoInicial.desde);
    const [hastaIso, setHastaIso] = useState(periodoInicial.hasta);
    const [periodoAplicado, setPeriodoAplicado] = useState(periodoInicial);
    const [errorPeriodo, setErrorPeriodo] = useState('');
    const resumen = useMemo(
        () => calcularResumenTrabajos(trabajos, periodoAplicado.desde, periodoAplicado.hasta),
        [trabajos, periodoAplicado],
    );

    const consultar = () => {
        if (!esFechaIso(desdeIso) || !esFechaIso(hastaIso)) {
            setErrorPeriodo('Ingresa fechas válidas con el formato AAAA-MM-DD.');
            return;
        }
        if (desdeIso > hastaIso) {
            setErrorPeriodo('La fecha «Desde» no puede ser posterior a «Hasta».');
            return;
        }
        setPeriodoAplicado({ desde: desdeIso, hasta: hastaIso });
        setErrorPeriodo('');
    };

    const exportar = async () => {
        const columnas = ['Fecha', 'Referencia', 'Cliente', 'Estado', 'Total USD', 'Pagado USD', 'Saldo USD'];
        const filas = resumen.filas.map((fila) => [
            fila.fecha,
            fila.ref,
            fila.cliente,
            fila.estado,
            fila.total.toFixed(2),
            fila.pagado.toFixed(2),
            fila.saldo.toFixed(2),
        ]);
        const csv = `\uFEFF${[columnas, ...filas].map((fila) => fila.map(celdaCsv).join(',')).join('\r\n')}`;
        const nombreArchivo = `reporte-cristalia-${periodoAplicado.desde}-${periodoAplicado.hasta}.csv`;

        try {
            if (Platform.OS === 'web') {
                const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                const enlace = document.createElement('a');
                enlace.href = url;
                enlace.download = nombreArchivo;
                document.body.appendChild(enlace);
                enlace.click();
                enlace.remove();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
                return;
            }
            await Share.share({ title: 'Reporte de Cristalia', message: csv });
        } catch {
            Alert.alert('No se pudo exportar', 'Intenta nuevamente descargar o compartir el reporte.');
        }
    };

    return (
        <View style={styles.pantalla}>
            <CabeceraMarca titulo="Reportes" subtitulo="Consulta cotizado, cobrado y pendiente por período." />
            <ContenedorScroll>
                <View style={styles.bloque}>
                    <Text style={styles.seccion}>Consulta del período</Text>
                    <View style={styles.fechas}>
                        <CampoFecha label="Desde" value={desdeIso} onChangeText={setDesdeIso} />
                        <CampoFecha label="Hasta" value={hastaIso} onChangeText={setHastaIso} />
                    </View>
                    <Text style={styles.hint}>
                        Usa el formato AAAA-MM-DD. Inicialmente se muestra el mes en curso.
                    </Text>
                    {errorPeriodo ? <Text style={styles.error} accessibilityRole="alert">{errorPeriodo}</Text> : null}
                    <Pressable style={estilosComunes.botonSecundario} onPress={consultar}>
                        <Ionicons name={iconosNav.buscar} size={21} color={colores.marca} />
                        <Text style={estilosComunes.textoBotonSecundario}>Consultar período</Text>
                    </Pressable>
                </View>

                <View style={styles.bloque}>
                    <Text style={styles.seccion}>Resumen del reporte</Text>
                    <Text style={styles.sub}>
                        {formatearRangoPeriodo(periodoAplicado.desde, periodoAplicado.hasta)} · {resumen.filas.length} cotizaciones · Valores en USD
                    </Text>
                    <View style={estilosComunes.tarjeta}>
                        <Fila label="Cotizaciones" valor={String(resumen.filas.length)} />
                        <Fila label="Cotizado" valor={formatearUsd(resumen.cotizado)} />
                        <Fila label="Cobrado" valor={formatearUsd(resumen.cobrado)} />
                        <View style={estilosComunes.separador} />
                        <Fila label="Pendiente" valor={formatearUsd(resumen.pendiente)} fuerte />
                    </View>
                    <Pressable style={estilosComunes.botonSecundario} onPress={exportar}>
                        <Ionicons name={iconosNav.descargar} size={21} color={colores.marca} />
                        <Text style={estilosComunes.textoBotonSecundario}>Descargar reporte CSV</Text>
                    </Pressable>
                    <Text style={styles.sub}>
                        El archivo contiene fecha, referencia, cliente, estado, total, pagado y saldo.
                    </Text>
                </View>

                <View style={styles.bloque}>
                    <Text style={styles.seccion}>Detalle por cotización</Text>
                    <Text style={styles.sub}>
                        {resumen.filas.length === 0
                            ? 'No hay cotizaciones en el período aplicado. Registra una en Solicitudes o cambia las fechas.'
                            : `${resumen.filas.length} trabajos en el período.`}
                    </Text>
                    {resumen.filas.map((f) => (
                        <View key={f.ref} style={estilosComunes.tarjeta}>
                            <View style={styles.filaRef}>
                                <Text style={styles.ref}>{f.ref}</Text>
                                <BadgeEstado estado={f.estado} />
                            </View>
                            <Text style={styles.cliente}>{f.cliente}</Text>
                            <Text style={styles.fecha}>{formatearFechaCorta(f.fecha)}</Text>
                            <Fila label="Total" valor={formatearUsd(f.total)} />
                            <Fila label="Pagado" valor={formatearUsd(f.pagado)} />
                            <Fila label="Saldo" valor={formatearUsd(f.saldo)} fuerte />
                        </View>
                    ))}
                </View>
            </ContenedorScroll>
        </View>
    );
}

function celdaCsv(valor) {
    const texto = String(valor ?? '');
    const seguro = /^[\t\r=+\-@]/.test(texto) ? `'${texto}` : texto;
    return `"${seguro.replace(/"/g, '""')}"`;
}

function CampoFecha({ label, value, onChangeText }) {
    return (
        <View style={styles.campoFecha}>
            <Text style={styles.etiqueta}>{label}</Text>
            <TextInput
                style={styles.entrada}
                value={value}
                onChangeText={onChangeText}
                placeholder="AAAA-MM-DD"
                placeholderTextColor={colores.textoSuave}
                autoCapitalize="none"
                maxLength={10}
            />
            <Text style={styles.legible}>{formatearFechaCorta(value)}</Text>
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
    error: { fontFamily: fuentes.regular, fontSize: 13, color: colores.advertencia },
    fechas: { flexDirection: 'row', gap: 12 },
    campoFecha: { flex: 1, gap: 6 },
    etiqueta: { fontFamily: fuentes.semibold, fontSize: 14, color: colores.texto },
    entrada: {
        fontFamily: fuentes.regular,
        backgroundColor: colores.tarjeta,
        borderWidth: 1,
        borderColor: colores.borde,
        borderRadius: 12,
        padding: 14,
        fontSize: 16,
        color: colores.texto,
    },
    legible: { fontFamily: fuentes.regular, fontSize: 12, color: colores.textoSuave },
    filaRef: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    ref: { fontFamily: fuentes.regular, fontSize: 13, color: colores.textoSuave },
    cliente: { fontFamily: fuentes.semibold, fontSize: 16, color: colores.texto, marginBottom: 4 },
    fecha: { fontFamily: fuentes.regular, fontSize: 12, color: colores.textoSuave, marginBottom: 6 },
    filaLabel: { flex: 1, fontFamily: fuentes.regular, fontSize: 15, color: colores.textoSuave },
    filaValor: { fontFamily: fuentes.regular, fontSize: 15, color: colores.texto },
    fuerte: { fontFamily: fuentes.regular, fontSize: 17, color: colores.texto },
    fuerteValor: { fontFamily: fuentes.bold, fontSize: 18, color: colores.marca },
});
