import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colores } from '../theme/colores';

export default function AvisoSincronizacion({ mensaje, onReintentar }) {
    if (!mensaje) return null;

    return (
        <View style={styles.aviso}>
            <Text style={styles.mensaje}>{mensaje}</Text>
            {onReintentar ? (
                <Pressable
                    accessibilityRole="button"
                    onPress={onReintentar}
                    style={styles.boton}
                >
                    <Text style={styles.textoBoton}>Reintentar sincronización</Text>
                </Pressable>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    aviso: {
        backgroundColor: colores.advertenciaClaro,
        borderRadius: 10,
        padding: 12,
        gap: 8,
    },
    mensaje: {
        color: colores.advertencia,
        fontSize: 13,
        lineHeight: 19,
    },
    boton: {
        alignSelf: 'flex-start',
        paddingVertical: 4,
    },
    textoBoton: {
        color: colores.primario,
        fontWeight: '600',
    },
});
