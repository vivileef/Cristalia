import { StyleSheet, Text, View } from 'react-native';
import { CabeceraVolver } from '../components/cabecera';
import { ContenedorScroll } from '../components/contenedorScroll';
import ListaSolicitudes from '../components/ListaSolicitudes';
import RegistrarSolicitud from '../components/RegistrarSolicitud';
import { colores } from '../theme/colores';
import { estilosComunes } from '../theme/estilosComunes';
import { fuentes } from '../theme/tipografia';

export default function GestorSolicitudesScreen({ onVolver }) {
    return (
        <View style={styles.pantalla}>
            <CabeceraVolver
                titulo="Gestor de solicitudes"
                subtitulo="Práctica de estado compartido con Context API."
                onVolver={onVolver}
            />
            <ContenedorScroll>
                <View style={[estilosComunes.tarjeta, styles.tarjeta]}>
                    <Text style={styles.tituloSeccion}>Registrar una solicitud</Text>
                    <RegistrarSolicitud />
                </View>
                <View style={[estilosComunes.tarjeta, styles.tarjeta]}>
                    <Text style={styles.tituloSeccion}>Solicitudes registradas</Text>
                    <ListaSolicitudes />
                </View>
            </ContenedorScroll>
        </View>
    );
}

const styles = StyleSheet.create({
    pantalla: {
        flex: 1,
        backgroundColor: colores.fondo,
    },
    tarjeta: {
        gap: 12,
    },
    tituloSeccion: {
        fontFamily: fuentes.semibold,
        fontSize: 17,
        color: colores.texto,
    },
});
