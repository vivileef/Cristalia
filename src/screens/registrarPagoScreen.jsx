import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CabeceraVolver } from '../components/cabecera';
import { ContenedorScroll } from '../components/contenedorScroll';
import { colores } from '../theme/colores';
import { estilosComunes } from '../theme/estilosComunes';
import { formatearUsd, saldoPendiente } from '../data/datosGrupo';

const METODOS_PAGO = [
    'Efectivo',
    'Transferencia bancaria',
    'Depósito bancario',
    'Tarjeta de crédito/débito',
    'Cheque',
    'Otro',
];

export default function RegistrarPagoScreen({ trabajo, onVolver, onConfirmar }) {
    const saldo = saldoPendiente(trabajo);
    const [monto, setMonto] = useState('');
    const [metodo, setMetodo] = useState('Transferencia bancaria');
    const [errorMonto, setErrorMonto] = useState('');
    const [mostrarMetodos, setMostrarMetodos] = useState(false);
    const [guardando, setGuardando] = useState(false);

    const confirmar = async () => {
        if (guardando) return;
        const entrada = monto.trim();
        if (!/^\d+(?:[.,]\d{1,2})?$/.test(entrada)) {
            setErrorMonto('Ingresa un monto numérico válido (máximo 2 decimales).');
            return;
        }

        const valor = Number(entrada.replace(',', '.'));
        const valorCentavos = Math.round(valor * 100);
        const saldoCentavos = Math.round(saldo * 100);

        if (!Number.isSafeInteger(valorCentavos) || valorCentavos <= 0) {
            setErrorMonto('El monto debe ser mayor que cero.');
            return;
        }
        if (valorCentavos > saldoCentavos) {
            setErrorMonto(`El monto no puede superar el saldo de ${formatearUsd(saldo)}.`);
            return;
        }

        setErrorMonto('');
        setGuardando(true);
        try {
            if (await onConfirmar({ monto: valor, metodo }) === false) {
                setErrorMonto('No se pudo registrar. Revisa el saldo pendiente e inténtalo de nuevo.');
            }
        } catch (error) {
            setErrorMonto(
                error instanceof Error
                    ? error.message
                    : 'No se pudo guardar el pago. Comprueba tu conexión e inténtalo de nuevo.',
            );
        } finally {
            setGuardando(false);
        }
    };

    if (!trabajo) return null;

    return (
        <View style={styles.pantalla}>
            <CabeceraVolver
                titulo="Registrar pago"
                subtitulo={`${trabajo.referencia} · Saldo ${formatearUsd(saldo)}`}
                onVolver={onVolver}
            />
            <ContenedorScroll>
                <View style={styles.campo}>
                    <Text style={styles.etiqueta}>Importe recibido (USD)</Text>
                    <TextInput
                        accessibilityLabel="Importe recibido en dólares"
                        style={styles.entrada}
                        value={monto}
                        onChangeText={(valor) => {
                            setMonto(valor);
                            if (errorMonto) setErrorMonto('');
                        }}
                        keyboardType="decimal-pad"
                        placeholder="Ej. 25,00"
                        placeholderTextColor={colores.textoSuave}
                    />
                    <Text style={styles.ayuda}>Saldo disponible: {formatearUsd(saldo)}</Text>
                    {errorMonto ? (
                        <Text style={styles.error} accessibilityRole="alert">
                            {errorMonto}
                        </Text>
                    ) : null}
                </View>
                <View style={styles.campo}>
                    <Text style={styles.etiqueta}>Forma de pago</Text>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ expanded: mostrarMetodos }}
                        style={styles.selector}
                        onPress={() => setMostrarMetodos((visible) => !visible)}
                    >
                        <Text style={styles.valorSelector}>{metodo}</Text>
                        <Ionicons
                            name={mostrarMetodos ? 'chevron-up' : 'chevron-down'}
                            size={20}
                            color={colores.textoSuave}
                        />
                    </Pressable>
                    {mostrarMetodos ? (
                        <View style={styles.opciones}>
                            {METODOS_PAGO.map((opcion) => (
                                <Pressable
                                    key={opcion}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: metodo === opcion }}
                                    style={[
                                        styles.opcion,
                                        metodo === opcion && styles.opcionSeleccionada,
                                    ]}
                                    onPress={() => {
                                        setMetodo(opcion);
                                        setMostrarMetodos(false);
                                    }}
                                >
                                    <Text
                                        style={[
                                            styles.textoOpcion,
                                            metodo === opcion && styles.textoOpcionSeleccionada,
                                        ]}
                                    >
                                        {opcion}
                                    </Text>
                                    {metodo === opcion ? (
                                        <Ionicons name="checkmark" size={18} color={colores.marca} />
                                    ) : null}
                                </Pressable>
                            ))}
                        </View>
                    ) : null}
                </View>
                <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: guardando }}
                    disabled={guardando}
                    style={[estilosComunes.botonPrimario, guardando && styles.botonDeshabilitado]}
                    onPress={confirmar}
                >
                    {guardando ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={estilosComunes.textoBotonPrimario}>Guardar pago</Text>
                    )}
                </Pressable>
            </ContenedorScroll>
        </View>
    );
}

const styles = StyleSheet.create({
    pantalla: { flex: 1, backgroundColor: colores.fondo },
    campo: { gap: 8 },
    etiqueta: { fontSize: 14, fontWeight: '600', color: colores.texto },
    entrada: {
        backgroundColor: colores.tarjeta,
        borderWidth: 1,
        borderColor: colores.borde,
        borderRadius: 12,
        padding: 14,
        minHeight: 54,
        fontSize: 16,
        color: colores.texto,
    },
    ayuda: { fontSize: 13, color: colores.textoSuave },
    error: { fontSize: 13, color: '#b91c1c', lineHeight: 18 },
    selector: {
        minHeight: 54,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: colores.borde,
        borderRadius: 12,
        backgroundColor: colores.tarjeta,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    valorSelector: { fontSize: 16, color: colores.texto },
    opciones: {
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colores.borde,
        borderRadius: 12,
        backgroundColor: colores.tarjeta,
    },
    opcion: {
        minHeight: 48,
        paddingHorizontal: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: colores.borde,
    },
    opcionSeleccionada: { backgroundColor: colores.primarioClaro },
    textoOpcion: { fontSize: 15, color: colores.texto },
    textoOpcionSeleccionada: { fontWeight: '600', color: colores.marca },
    botonDeshabilitado: { opacity: 0.7 },
});
