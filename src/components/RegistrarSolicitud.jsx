import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Boton from './Boton';
import { estilosComunes } from '../theme/estilosComunes';
import { useSolicitudes } from '../context/SolicitudesContext';
import { colores } from '../theme/colores';
import { fuentes } from '../theme/tipografia';

export default function RegistrarSolicitud() {
    const { agregarSolicitud } = useSolicitudes();
    const [nombre, setNombre] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [error, setError] = useState('');

    const registrar = () => {
        const nombreLimpio = nombre.trim();
        if (!nombreLimpio) {
            setError('Escribe el nombre de la solicitud.');
            return;
        }

        agregarSolicitud({
            nombre: nombreLimpio,
            descripcion: descripcion.trim(),
        });
        setNombre('');
        setDescripcion('');
        setError('');
    };

    return (
        <View>
            <Text style={estilosComunes.etiquetaInput}>Nombre de la solicitud</Text>
            <TextInput
                accessibilityLabel="Nombre de la solicitud"
                style={estilosComunes.input}
                value={nombre}
                onChangeText={setNombre}
                placeholder="Ej. Cotización para una ventana"
                returnKeyType="next"
            />
            <Text style={estilosComunes.etiquetaInput}>Descripción (opcional)</Text>
            <TextInput
                accessibilityLabel="Descripción de la solicitud"
                style={estilosComunes.input}
                value={descripcion}
                onChangeText={setDescripcion}
                placeholder="Agrega un detalle"
                onSubmitEditing={registrar}
                returnKeyType="done"
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Boton texto="Registrar solicitud" onPress={registrar} />
        </View>
    );
}

const styles = StyleSheet.create({
    error: {
        color: colores.advertencia,
        fontFamily: fuentes.regular,
        fontSize: 13,
        marginBottom: 10,
    },
});
