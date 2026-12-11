# Control de Errores de Comunicación API (`try`, `catch`, `finally`)

## 1. Código implementado

La pantalla se implementó en `src/screens/ControlErroresAPIScreen.jsx` con:
- Consulta a una API pública (`https://jsonplaceholder.typicode.com/posts?_limit=8`) y un modo de falla simulada (`https://servidor-inexistente-cristalia.invalid/api/solicitudes`).
- Manejo completo mediante `try`, `catch` y `finally`.
- Mensaje comprensible para el usuario cuando ocurre un fallo de red o HTTP.
- Botón **«Reintentar»** para repetir la consulta sin reiniciar la app.
- Registro técnico básico anonimizado (sin tokens, contraseñas ni datos personales).

```jsx
const URL_VALIDA = 'https://jsonplaceholder.typicode.com/users?_limit=8';
const URL_INVALIDA = 'https://servidor-inexistente-cristalia.invalid/api/solicitudes';

function crearRegistroTecnicoAnonimizado(error, urlUsada, codigoHttp = null) {
    let host = 'desconocido';
    try {
        host = new URL(urlUsada).host;
    } catch {
        host = 'url-invalida';
    }

    return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
        host,
        codigoHttp,
        tipoError: error?.name || 'Error',
        detalleTecnico: error?.message || 'Fallo de red o tiempo de espera agotado',
    };
}

const consultarAPI = useCallback(async (usarUrlInvalida = simularFalla) => {
    const urlObjetivo = usarUrlInvalida ? URL_INVALIDA : URL_VALIDA;
    setCargando(true);
    setMensajeUsuario(null);

    try {
        const respuesta = await fetch(urlObjetivo);

        if (!respuesta.ok) {
            const errHttp = new Error(`Respuesta HTTP ${respuesta.status}`);
            errHttp.name = 'HttpError';
            errHttp.status = respuesta.status;
            throw errHttp;
        }

        const json = await respuesta.json();
        setDatos(Array.isArray(json) ? json : []);
    } catch (error) {
        setDatos([]);
        setMensajeUsuario(
            'No pudimos conectar con el servidor en este momento. Verifica tu conexión a internet o intenta nuevamente.'
        );

        const registro = crearRegistroTecnicoAnonimizado(
            error,
            urlObjetivo,
            error?.status ?? null
        );
        setRegistrosTecnicos((prev) => [registro, ...prev].slice(0, 5));
        console.warn('[ControlErroresAPI]', JSON.stringify(registro));
    } finally {
        setCargando(false);
    }
}, [simularFalla]);
```

---

## 2. Diferencia entre manejar una excepción y usar un servicio de *Crash Reporting*

| Aspecto | Manejo de excepciones (`try` / `catch` / `finally`) | Servicio de *Crash Reporting* (ej. Sentry, Firebase Crashlytics) |
| :--- | :--- | :--- |
| **Propósito** | Controlar errores esperados (fallos de red, timeouts, HTTP 4xx/5xx) para que la app **no se cierre** y muestre una salida útil al usuario. | Capturar **cierres inesperados** (*crashes*) o excepciones no controladas en producción para diagnosticarlos después. |
| **Impacto en el usuario** | La app sigue funcionando, muestra un mensaje claro y ofrece recuperación (botón **Reintentar**). | El usuario ya sufrió el cierre o bloqueo de la app; el servicio solo envía el reporte en segundo plano. |
| **Cuándo actúa** | En tiempo real dentro del flujo de la pantalla o función afectada. | Cuando ocurre un error fatal no capturado (o un evento enviado explícitamente). |
| **Información registrada** | Logs locales o eventos controlados y anonimizados. | Stack trace completo, versión de app, sistema operativo, modelo de dispositivo y contexto del fallo. |

---

## 3. Capturas de pantalla que debes tomar

Abre la app, ve a **Solicitudes** y pulsa **"Práctica: Control de errores API"**:

1. **Captura 1 — Carga exitosa inicial:**
   - Modo en **Servidor válido (Conexión normal)** mostrando la lista de registros cargados desde la API.
2. **Captura 2 — Falla simulada:**
   - Pulsa el botón superior para cambiar a **Modo: Servidor incorrecto (Falla simulada)** (o desactiva el Wi-Fi/datos).
   - Toma captura mostrando el mensaje comprensible para el usuario (*"No pudimos conectar con el servidor..."*), el botón **Reintentar** y el panel inferior con el registro técnico anonimizado.
3. **Captura 3 — Recuperación tras restablecer conexión:**
   - Vuelve a cambiar a **Servidor válido (Conexión normal)** (o reactiva el Wi-Fi/datos) y pulsa **Reintentar**.
   - Toma captura mostrando que la lista vuelve a cargar correctamente sin reiniciar la aplicación.

---

## 4. Ejemplo de registro técnico anonimizado

```json
{
  "id": "1765438800123-a9f2k",
  "timestamp": "2026-12-11T07:40:00.123Z",
  "host": "servidor-inexistente-cristalia.invalid",
  "codigoHttp": null,
  "tipoError": "TypeError",
  "detalleTecnico": "Network request failed"
}
```

> **Nota de privacidad:** No se registran tokens de autorización, encabezados privados, contraseñas, correos ni parámetros de consulta sensibles.
