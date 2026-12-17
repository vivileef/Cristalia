# Cristalia Equipo (ULEAM)

App móvil grupal para talleres de vidriería y aluminio: cotizaciones, trabajos, materiales, pagos y reportes. Stack: **Expo SDK 57** y **React Native**. En el dispositivo se muestra como **Cristalia Equipo** (distinta de la práctica individual **Cristalia**).

## Inicio rápido

```bash
git clone https://github.com/vivileef/Cristalia.git
cd Cristalia
npm install
npm start          # Expo Go
npm run start:apk  # APK EAS de desarrollo
```

| Comando | Uso |
|---------|-----|
| `npm start` | Desarrollo con **Expo Go** |
| `npm run start:apk` | **Cristalia Equipo** instalada (dev client) |
| `npm run build:android` | Generar APK con EAS (`development`) |
| `npm run web` | Navegador |

**APK oficial (1.0.1):** [d286ec26 en Expo](https://expo.dev/accounts/velyevy/projects/cristalia-solicitudes/builds/d286ec26-8039-461d-bf41-4a11ccf165d3)

**Cuentas:** la app permite crear una cuenta e iniciar sesión con correo y contraseña. Laravel guarda las cuentas en `users` y las contraseñas con hash; los trabajos y cotizaciones son compartidos por el taller entre cuentas.

## Práctica: estado con Context API

En **Solicitudes**, abre **Práctica: Gestor con Context API** para registrar y eliminar solicitudes. El formulario y la lista comparten el estado de `SolicitudesContext`, así que el total y la lista se actualizan automáticamente. El estado vive en memoria y se reinicia al cerrar la app.

Para probarlo en web: `npm run web`. También puedes usar Expo Go con `npm start` o el APK de desarrollo con `npm run start:apk`.

Para las evidencias, captura: (1) la lista vacía con total 0, (2) una solicitud agregada con el total actualizado y (3) la lista después de eliminarla, con el total actualizado.

## Práctica: API Laravel

El único backend Laravel completo del proyecto está en `laravel-runtime` (no en `backend/laravel`, que contiene una ruta de ejemplo antigua). Las cotizaciones, los clientes y el estado de cada trabajo se guardan en la tabla `trabajos` de SQLite, archivo `laravel-runtime/database/database.sqlite`. El catálogo de materiales y su precio por m² se guardan en `materiales`; desde **Materiales** puedes crear, buscar, editar y eliminar entradas. Los trabajos ya guardados conservan el nombre del material aunque luego se edite o quite del catálogo. La pantalla **Trabajos** los vuelve a cargar desde Laravel y **Reportes** usa esos mismos trabajos.

Al guardar una solicitud en **Solicitudes**, la app abre **Pagos**. Allí puedes revisar el total recibido y pendiente por cliente e iniciar el registro de un pago.

Inicia el backend en una terminal desde la raíz del proyecto:

```powershell
cd "laravel-runtime"
php artisan migrate
php artisan serve --host 0.0.0.0 --port 8000 --no-reload
```

Deja esa terminal abierta. En una segunda terminal, desde la raíz del proyecto, inicia la app con `npm run web` (navegador) o `npm start` (Expo Go). El emulador Android usa `10.0.2.2` automáticamente. Para un teléfono físico, configura la IP local de tu PC antes de iniciar Expo:

```powershell
$env:EXPO_PUBLIC_API_BASE_URL = "http://IP-DE-TU-PC:8000/api"
npm start
```

`--no-reload` evita que el servidor local de PHP pierda la configuración de SQLite al iniciarse en Windows. Si cambias `.env`, reinicia el servidor manualmente.

Al iniciar el backend por primera vez, `php artisan migrate` crea las tablas `users`, `personal_access_tokens`, `trabajos`, `pagos` y `materiales` en `laravel-runtime/database/database.sqlite`. También precarga los materiales actuales. En DB Browser for SQLite, abre ese archivo para revisar cuentas, trabajos, pagos y materiales; `trabajos.cliente` contiene el nombre del cliente y `trabajos.detalles` conserva campos adicionales como medidas e historial. Cada fila de `pagos` guarda un cobro individual asociado al trabajo y a la cuenta que lo registró. `materiales` conserva la descripción y el precio por m². Para consultar desde Laravel, ejecuta `php artisan tinker` y luego `DB::table('users')->get();`, `DB::table('trabajos')->get();`, `DB::table('pagos')->get();` o `DB::table('materiales')->get();`.

Los importes pagados que ya existían antes de crear `pagos` se conservan en `trabajos.pagado`; no se inventan transacciones históricas sin fecha ni método conocidos. Los pagos nuevos sí aparecen individualmente en la tabla y en la sección **Pagos**.

Regístrate desde la pantalla de acceso mientras Laravel está ejecutándose; después podrás iniciar sesión desde otro dispositivo conectado al mismo backend. Para que eso funcione, usa la IP local de la PC en `EXPO_PUBLIC_API_BASE_URL` en lugar de `127.0.0.1`. El API exige un token Sanctum para leer o guardar trabajos, solicitudes y materiales.

## Estructura

```
App.js
app.config.js
src/screens/     # Inicio, Solicitudes, Trabajos, Pagos, …
src/components/
src/utils/
```

## Autoría

Proyecto académico — Cristalia, Manta (Ecuador).
