import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colores } from '../theme/colores';
import { estilosComunes } from '../theme/estilosComunes';
import { fuentes } from '../theme/tipografia';

export default function LoginScreen({ onLogin, mensajeErrorInicial = '' }) {
    const [modoRegistro, setModoRegistro] = useState(false);
    const [nombre, setNombre] = useState('');
    const [correo, setCorreo] = useState('');
    const [clave, setClave] = useState('');
    const [confirmacionClave, setConfirmacionClave] = useState('');
    const [mensajeError, setMensajeError] = useState(mensajeErrorInicial);
    const [cargando, setCargando] = useState(false);

    const autenticar = async () => {
        setMensajeError('');

        if (modoRegistro && clave !== confirmacionClave) {
            setMensajeError('Las contraseñas no coinciden.');
            return;
        }

        setCargando(true);
        try {
            await onLogin({
                modoRegistro,
                nombre: nombre.trim(),
                correo: correo.trim(),
                clave,
            });
        } catch (error) {
            const mensaje =
                error instanceof Error ? error.message : 'No se pudo completar la autenticación.';
            setMensajeError(mensaje);
        } finally {
            setCargando(false);
        }
    };

    const cambiarModo = () => {
        setModoRegistro((actual) => !actual);
        setMensajeError('');
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.logoWrap}>
                    <Text style={styles.logo}>C</Text>
                </View>
                <Text style={styles.titulo}>Cristalia Equipo</Text>
                <Text style={styles.subtitulo}>
                    Gestión de cotizaciones y trabajos para talleres de vidrio templado
                </Text>
            </View>

            <View style={styles.form}>
                <Text style={styles.tituloFormulario}>
                    {modoRegistro ? 'Crear cuenta del taller' : 'Iniciar sesión'}
                </Text>

                {modoRegistro ? (
                    <>
                        <Text style={styles.etiqueta}>Nombre</Text>
                        <TextInput
                            accessibilityLabel="Nombre"
                            style={styles.input}
                            value={nombre}
                            onChangeText={setNombre}
                            placeholder="Tu nombre"
                            placeholderTextColor={colores.textoSuave}
                            autoCapitalize="words"
                            autoComplete="name"
                            returnKeyType="next"
                        />
                    </>
                ) : null}

                <Text style={styles.etiqueta}>Correo electrónico</Text>
                <TextInput
                    accessibilityLabel="Correo electrónico"
                    style={styles.input}
                    value={correo}
                    onChangeText={setCorreo}
                    placeholder="usuario@correo.com"
                    placeholderTextColor={colores.textoSuave}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    textContentType="emailAddress"
                    returnKeyType="next"
                />

                <Text style={styles.etiqueta}>Contraseña</Text>
                <TextInput
                    accessibilityLabel="Contraseña"
                    style={styles.input}
                    value={clave}
                    onChangeText={setClave}
                    placeholder={modoRegistro ? 'Mínimo 8 caracteres' : 'Tu contraseña'}
                    placeholderTextColor={colores.textoSuave}
                    secureTextEntry
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete={modoRegistro ? 'new-password' : 'current-password'}
                    textContentType={modoRegistro ? 'newPassword' : 'password'}
                    onSubmitEditing={modoRegistro ? undefined : autenticar}
                    returnKeyType={modoRegistro ? 'next' : 'go'}
                />

                {modoRegistro ? (
                    <>
                        <Text style={styles.etiqueta}>Confirmar contraseña</Text>
                        <TextInput
                            accessibilityLabel="Confirmar contraseña"
                            style={styles.input}
                            value={confirmacionClave}
                            onChangeText={setConfirmacionClave}
                            placeholder="Repite tu contraseña"
                            placeholderTextColor={colores.textoSuave}
                            secureTextEntry
                            autoCapitalize="none"
                            autoCorrect={false}
                            autoComplete="new-password"
                            textContentType="newPassword"
                            onSubmitEditing={autenticar}
                            returnKeyType="go"
                        />
                    </>
                ) : null}

                {mensajeError ? (
                    <View style={styles.cajaError} accessibilityRole="alert">
                        <Text style={styles.textoError}>{mensajeError}</Text>
                    </View>
                ) : null}

                <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: cargando }}
                    style={[estilosComunes.botonPrimario, cargando && styles.botonCargando]}
                    disabled={cargando}
                    onPress={autenticar}
                >
                    {cargando ? (
                        <ActivityIndicator color="#ffffff" />
                    ) : (
                        <Text style={estilosComunes.textoBotonPrimario}>
                            {modoRegistro ? 'Crear cuenta' : 'Iniciar sesión'}
                        </Text>
                    )}
                </Pressable>

                <Pressable
                    accessibilityRole="button"
                    disabled={cargando}
                    onPress={cambiarModo}
                    style={styles.cambiarModo}
                >
                    <Text style={styles.textoCambiarModo}>
                        {modoRegistro
                            ? '¿Ya tienes cuenta? Inicia sesión'
                            : '¿No tienes cuenta? Regístrate'}
                    </Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 24,
        paddingVertical: 24,
        backgroundColor: colores.fondo,
    },
    header: {
        alignItems: 'center',
        marginBottom: 22,
        gap: 8,
    },
    logoWrap: {
        backgroundColor: colores.primarioClaro,
        borderRadius: 50,
        padding: 14,
        marginBottom: 4,
    },
    logo: {
        fontFamily: fuentes.bold,
        fontSize: 36,
        color: colores.marca,
    },
    titulo: {
        fontFamily: fuentes.bold,
        fontSize: 25,
        color: colores.texto,
        textAlign: 'center',
    },
    subtitulo: {
        fontFamily: fuentes.regular,
        fontSize: 14,
        color: colores.textoSuave,
        textAlign: 'center',
        lineHeight: 20,
        maxWidth: 320,
    },
    form: {
        width: '100%',
        maxWidth: 360,
        alignSelf: 'center',
        gap: 8,
    },
    tituloFormulario: {
        fontFamily: fuentes.semibold,
        fontSize: 18,
        color: colores.texto,
        marginBottom: 4,
    },
    etiqueta: {
        fontFamily: fuentes.semibold,
        fontSize: 13,
        color: colores.texto,
        marginTop: 4,
    },
    input: {
        fontFamily: fuentes.regular,
        borderWidth: 1,
        borderColor: colores.borde,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        backgroundColor: colores.tarjeta,
        fontSize: 16,
        color: colores.texto,
    },
    cajaError: {
        backgroundColor: '#fef2f2',
        borderWidth: 1,
        borderColor: '#fecaca',
        borderRadius: 12,
        padding: 12,
        marginTop: 4,
    },
    textoError: {
        fontFamily: fuentes.regular,
        fontSize: 14,
        color: '#991b1b',
        lineHeight: 20,
    },
    botonCargando: {
        opacity: 0.7,
    },
    cambiarModo: {
        alignItems: 'center',
        paddingVertical: 10,
    },
    textoCambiarModo: {
        fontFamily: fuentes.semibold,
        fontSize: 14,
        color: colores.marca,
    },
});
