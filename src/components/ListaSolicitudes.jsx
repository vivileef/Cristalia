import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSolicitudes } from '../context/SolicitudesContext';
import { colores } from '../theme/colores';
import { estilosComunes } from '../theme/estilosComunes';
import { fuentes } from '../theme/tipografia';

export default function ListaSolicitudes() {
    const { solicitudes, eliminarSolicitud } = useSolicitudes();

    return (
        <View>
            <Text style={styles.total}>Total de solicitudes: {solicitudes.length}</Text>
            {solicitudes.length === 0 ? (
                <View style={[estilosComunes.tarjeta, styles.vacio]}>
                    <Text style={styles.descripcion}>Aún no hay solicitudes. Registra una para verla aquí.</Text>
                </View>
            ) : (
                solicitudes.map((solicitud) => (
                    <View key={solicitud.id} style={[estilosComunes.tarjeta, styles.tarjeta]}>
                        <View style={styles.detalle}>
                            <Text style={styles.nombre}>{solicitud.nombre}</Text>
                            {solicitud.descripcion ? (
                                <Text style={styles.descripcion}>{solicitud.descripcion}</Text>
                            ) : null}
                        </View>
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Eliminar ${solicitud.nombre}`}
                            hitSlop={8}
                            onPress={() => eliminarSolicitud(solicitud.id)}
                            style={styles.eliminar}
                        >
                            <Ionicons name="trash-outline" size={20} color={colores.advertencia} />
                        </Pressable>
                    </View>
                ))
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    total: {
        fontFamily: fuentes.semibold,
        fontSize: 16,
        color: colores.texto,
        marginBottom: 12,
    },
    tarjeta: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
        gap: 12,
    },
    detalle: {
        flex: 1,
        gap: 5,
    },
    nombre: {
        fontFamily: fuentes.semibold,
        fontSize: 15,
        color: colores.texto,
    },
    descripcion: {
        fontFamily: fuentes.regular,
        fontSize: 13,
        color: colores.textoSuave,
        lineHeight: 19,
    },
    eliminar: {
        padding: 8,
    },
    vacio: {
        paddingVertical: 16,
    },
});
