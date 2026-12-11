import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { CabeceraVolver } from '../components/cabecera';
import { ContenedorScroll } from '../components/contenedorScroll';
import { colores } from '../theme/colores';
import { estilosComunes } from '../theme/estilosComunes';
import { formatearUsd, saldoPendiente } from '../data/datosGrupo';
import { parsearImporte } from '../utils/importe';

export default function RegistrarPagoScreen({ trabajo, onVolver, onConfirmar }) {
    const saldo = saldoPendiente(trabajo);
    const [monto, setMonto] = useState('');
    const [metodo, setMetodo] = useState('Transferencia');

    const confirmar = () => {
        const valor = parsearImporte(monto);
        if (valor === null || valor <= 0) {
            Alert.alert('Monto inválido', 'Ingresa un valor mayor a cero.');
            return;
        }
        if (valor > saldo) {
            Alert.alert('Monto excedido', `El saldo pendiente es ${formatearUsd(saldo)}.`);
            return;
        }
        if (!metodo.trim()) {
            Alert.alert('Forma de pago requerida', 'Indica cómo se recibió el pago.');
            return;
        }
        onConfirmar({ monto: valor, metodo });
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
                        style={styles.entrada}
                        value={monto}
                        onChangeText={setMonto}
                        keyboardType="decimal-pad"
                        placeholder="Ingresa el pago"
                        placeholderTextColor={colores.textoSuave}
                    />
                    <Text style={styles.ayuda}>Saldo pendiente: {formatearUsd(saldo)}. El pago no puede superarlo.</Text>
                </View>
                <View style={styles.campo}>
                    <Text style={styles.etiqueta}>Forma de pago</Text>
                    <TextInput style={styles.entrada} value={metodo} onChangeText={setMetodo} />
                </View>
                <Pressable style={estilosComunes.botonPrimario} onPress={confirmar}>
                    <Text style={estilosComunes.textoBotonPrimario}>Guardar pago</Text>
                </Pressable>
            </ContenedorScroll>
        </View>
    );
}

const styles = StyleSheet.create({
    pantalla: { flex: 1, backgroundColor: colores.fondo },
    campo: { gap: 8 },
    etiqueta: { fontSize: 14, fontWeight: '600', color: colores.texto },
    ayuda: { fontSize: 13, color: colores.textoSuave, lineHeight: 19 },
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
});
