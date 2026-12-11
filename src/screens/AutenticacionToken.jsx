import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Boton from '../components/Boton';
import { CabeceraVolver } from '../components/cabecera';
import { TOKEN_LOGIN_API_URL, TOKEN_PROTECTED_API_URL } from '../constants/api';
import { colores } from '../theme/colores';
import { fuentes } from '../theme/tipografia';

const TOKEN_INVALIDO_DEMO = 'invalid-token-for-practice';

export default function AutenticacionToken({ onVolver }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [tokenAcceso, setTokenAcceso] = useState('');
    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState('');
    const [resultado401, setResultado401] = useState('');
    const controllerRef = useRef(null);

    useEffect(() => () => controllerRef.current?.abort(), []);

    const iniciarSesion = async () => {
        if (!username.trim() || !password) {
            setError('Ingresa el usuario y la contraseña de prueba.');
            return;
        }

        const controller = new AbortController();
        controllerRef.current = controller;
        setCargando(true);
        setError('');
        setResultado401('');
        setTokenAcceso('');
        setUsuario(null);

        try {
            const respuestaLogin = await fetch(TOKEN_LOGIN_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify({
                    username: username.trim(),
                    password,
                    expiresInMins: 30,
                }),
                signal: controller.signal,
            });
            const datosLogin = await respuestaLogin.json();

            if (!respuestaLogin.ok) {
                throw new Error(
                    datosLogin.message || `El servidor rechazó el acceso (HTTP ${respuestaLogin.status}).`,
                );
            }

            if (typeof datosLogin.accessToken !== 'string' || !datosLogin.accessToken) {
                throw new Error('La respuesta de autenticación no incluyó un token de acceso.');
            }

            const respuestaProtegida = await fetch(TOKEN_PROTECTED_API_URL, {
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${datosLogin.accessToken}`,
                },
                signal: controller.signal,
            });
            const datosUsuario = await respuestaProtegida.json();

            if (respuestaProtegida.status === 401) {
                throw new Error('El recurso protegido rechazó el token (HTTP 401).');
            }
            if (!respuestaProtegida.ok) {
                throw new Error(
                    datosUsuario.message || `No se pudo consultar el recurso (HTTP ${respuestaProtegida.status}).`,
                );
            }

            if (!controller.signal.aborted) {
                setTokenAcceso(datosLogin.accessToken);
                setUsuario(datosUsuario);
                setPassword('');
            }
        } catch (e) {
            if (e instanceof Error && e.name === 'AbortError') return;
            if (!controller.signal.aborted) {
                setError(
                    `No se pudo completar el inicio de sesión. ${
                        e instanceof Error ? e.message : 'Error desconocido.'
                    }`,
                );
            }
        } finally {
            if (!controller.signal.aborted) setCargando(false);
        }
    };

    const probarTokenInvalido = async () => {
        const controller = new AbortController();
        controllerRef.current = controller;
        setCargando(true);
        setError('');
        setResultado401('');

        try {
            const respuesta = await fetch(TOKEN_PROTECTED_API_URL, {
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${TOKEN_INVALIDO_DEMO}`,
                },
                signal: controller.signal,
            });

            if (respuesta.status === 401) {
                if (!controller.signal.aborted) {
                    setResultado401('Acceso denegado: el servidor respondió HTTP 401 al recibir un token inválido.');
                }
                return;
            }

            if (!respuesta.ok) {
                const datos = await respuesta.json();
                throw new Error(datos.message || `El servidor respondió HTTP ${respuesta.status}.`);
            }

            if (!controller.signal.aborted) {
                setResultado401(`El servidor respondió HTTP ${respuesta.status}; se esperaba HTTP 401.`);
            }
        } catch (e) {
            if (e instanceof Error && e.name === 'AbortError') return;
            if (!controller.signal.aborted) {
                setError(
                    `No se pudo comprobar el token inválido. ${
                        e instanceof Error ? e.message : 'Error desconocido.'
                    }`,
                );
            }
        } finally {
            if (!controller.signal.aborted) setCargando(false);
        }
    };

    const cerrarSesion = () => {
        controllerRef.current?.abort();
        controllerRef.current = null;
        setTokenAcceso('');
        setUsuario(null);
        setPassword('');
        setError('');
        setResultado401('');
        setCargando(false);
    };

    return (
        <View style={styles.pantalla}>
            <CabeceraVolver
                titulo="Autenticación con token"
                subtitulo="Inicio de sesión y consulta de un recurso protegido."
                onVolver={onVolver}
            />
            <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
                {cargando ? (
                    <View style={styles.indicador}>
                        <ActivityIndicator size="small" color={colores.marca} />
                        <Text style={styles.textoSuave}>Comunicándose con DummyJSON...</Text>
                    </View>
                ) : null}

                {tokenAcceso && usuario ? (
                    <View style={styles.tarjeta}>
                        <Text style={styles.estadoAutorizado}>Acceso autorizado</Text>
                        <Text style={styles.nombreUsuario}>
                            {usuario.firstName} {usuario.lastName}
                        </Text>
                        <Text style={styles.textoSuave}>Usuario: {usuario.username}</Text>
                        <Text style={styles.textoSuave}>ID: {usuario.id}</Text>
                        <Text style={styles.notaToken}>Token recibido y conservado en memoria. No se muestra.</Text>
                        {error ? <Text style={styles.error}>{error}</Text> : null}
                        {resultado401 ? <Text style={styles.error}>{resultado401}</Text> : null}
                        <Boton
                            texto="Probar token inválido (HTTP 401)"
                            variante="secundario"
                            onPress={probarTokenInvalido}
                            deshabilitado={cargando}
                        />
                        <Boton texto="Cerrar sesión" onPress={cerrarSesion} deshabilitado={cargando} />
                    </View>
                ) : (
                    <View style={styles.formulario}>
                        <Text style={styles.etiqueta}>Usuario</Text>
                        <TextInput
                            style={styles.input}
                            value={username}
                            onChangeText={setUsername}
                            placeholder="Usuario de prueba"
                            autoCapitalize="none"
                            autoCorrect={false}
                            editable={!cargando}
                            accessibilityLabel="Usuario"
                        />
                        <Text style={styles.etiqueta}>Contraseña</Text>
                        <TextInput
                            style={styles.input}
                            value={password}
                            onChangeText={setPassword}
                            placeholder="Contraseña de prueba"
                            secureTextEntry
                            autoCapitalize="none"
                            autoCorrect={false}
                            editable={!cargando}
                            onSubmitEditing={iniciarSesion}
                            accessibilityLabel="Contraseña"
                        />
                        {error ? <Text style={styles.error}>{error}</Text> : null}
                        <Boton
                            texto="Iniciar sesión y consultar recurso protegido"
                            onPress={iniciarSesion}
                            deshabilitado={cargando}
                        />
                        <Text style={styles.notaToken}>
                            El token se mantiene solo en memoria y se elimina al cerrar sesión.
                        </Text>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    pantalla: {
        flex: 1,
        backgroundColor: colores.fondo,
    },
    contenido: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
        gap: 16,
    },
    formulario: {
        gap: 10,
    },
    etiqueta: {
        fontFamily: fuentes.semibold,
        fontSize: 14,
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
    tarjeta: {
        backgroundColor: colores.tarjeta,
        borderColor: colores.borde,
        borderWidth: 1,
        borderRadius: 16,
        padding: 18,
        gap: 12,
    },
    estadoAutorizado: {
        fontFamily: fuentes.semibold,
        fontSize: 15,
        color: colores.exito,
    },
    nombreUsuario: {
        fontFamily: fuentes.bold,
        fontSize: 22,
        color: colores.texto,
    },
    textoSuave: {
        fontFamily: fuentes.regular,
        fontSize: 14,
        color: colores.textoSuave,
    },
    notaToken: {
        fontFamily: fuentes.regular,
        fontSize: 12,
        color: colores.textoSuave,
        lineHeight: 18,
    },
    error: {
        fontFamily: fuentes.regular,
        fontSize: 14,
        color: '#b91c1c',
        lineHeight: 20,
    },
    indicador: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
    },
});
