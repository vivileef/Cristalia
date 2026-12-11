# Optimización de Rendimiento en Listas: `ScrollView` vs `FlatList`

## 1. Generación de datos de prueba (120 solicitudes)

Se generó un arreglo determinista de **120 solicitudes de prueba** (`SOL-001` a `SOL-120`) en `src/data/datosRendimiento.js` mediante `generarSolicitudesPrueba(120)`.

---

## 2. Código Antes (Implementación inicial con `ScrollView`)

En la implementación inicial, se renderizan los 120 elementos de forma inmediata dentro de un `ScrollView` usando `.map()`, sin virtualización:

```jsx
<ScrollView
    style={estilos.lista}
    contentContainerStyle={estilos.listaContenido}
>
    {SOLICITUDES_PRUEBA_120.map((item) => (
        <TarjetaSolicitud
            key={item.id}
            item={item}
            seleccionada={item.id === seleccionadaId}
            onPress={manejarSeleccion}
        />
    ))}
</ScrollView>
```

### Problemas identificados en esta versión
- **Montaje inmediato de todos los nodos:** `ScrollView` crea y monta las 120 tarjetas al abrir la pantalla, incluso las que están fuera del área visible.
- **Mayor consumo de memoria:** Mantiene en memoria toda la jerarquía de vistas simultáneamente.
- **Riesgo de caída de FPS al iniciar o actualizar estado:** Si cambia el estado padre, todos los elementos montados deben evaluarse.

---

## 3. Código Después (Implementación optimizada con `FlatList`)

En la versión optimizada (`src/screens/RendimientoListaScreen.jsx`), se sustituyó `ScrollView` por `FlatList` y se aplicaron las siguientes mejoras:

1. **Identificadores estables:** `keyExtractor` memoizado con `useCallback` devolviendo `item.id` (`SOL-001`, etc.).
2. **Evitar re-renderizados innecesarios:** `TarjetaSolicitud` envuelta en `React.memo` y manejadores (`manejarSeleccion`, `renderItem`, `getItemLayout`) memoizados con `useCallback`.
3. **Cálculo de diseño predecible:** `getItemLayout` con altura fija (`ALTURA_ITEM_TOTAL = 106`) para evitar mediciones dinámicas durante el scroll.
4. **Control de lotes y ventana:** `initialNumToRender={12}`, `maxToRenderPerBatch={10}`, `windowSize={7}` y `removeClippedSubviews`.

```jsx
const TarjetaSolicitud = memo(function TarjetaSolicitud({ item, seleccionada, onPress }) {
    const infoEstado = estadoTrabajo[item.estado] || estadoTrabajo.cotizado;

    return (
        <Pressable
            onPress={() => onPress(item.id)}
            style={[
                estilos.tarjeta,
                seleccionada && estilos.tarjetaSeleccionada,
            ]}
        >
            {/* Contenido de la tarjeta */}
        </Pressable>
    );
});

const keyExtractor = useCallback((item) => item.id, []);

const getItemLayout = useCallback((_, index) => ({
    length: ALTURA_ITEM_TOTAL,
    offset: ALTURA_ITEM_TOTAL * index,
    index,
}), []);

const renderItem = useCallback(
    ({ item }) => (
        <TarjetaSolicitud
            item={item}
            seleccionada={item.id === seleccionadaId}
            onPress={manejarSeleccion}
        />
    ),
    [seleccionadaId, manejarSeleccion]
);

<FlatList
    style={estilos.lista}
    contentContainerStyle={estilos.listaContenido}
    data={SOLICITUDES_PRUEBA_120}
    keyExtractor={keyExtractor}
    renderItem={renderItem}
    getItemLayout={getItemLayout}
    initialNumToRender={12}
    maxToRenderPerBatch={10}
    windowSize={7}
    removeClippedSubviews
/>
```

---

## 4. Capturas de pantalla que debes sacar

Para documentar la actividad, abre la app en tu dispositivo, ve a la pestaña **Solicitudes** y pulsa **"Práctica: Rendimiento ScrollView vs FlatList"**. Toma las siguientes capturas:

1. **Captura 1 — Acceso a la pantalla:**
   - Pantalla de **Solicitudes** mostrando el botón *"Práctica: Rendimiento ScrollView vs FlatList"*.
2. **Captura 2 — Modo `ScrollView (Inicial)` al cargar:**
   - Con el selector superior en **ScrollView (Inicial)**, mostrando los primeros registros (`SOL-001`, `SOL-002`, etc.).
3. **Captura 3 — Modo `ScrollView (Inicial)` durante/después de scroll rápido:**
   - Tras deslizar rápidamente hacia abajo (por ejemplo alrededor de `SOL-060` o `SOL-100`), opcionalmente con el **Performance Monitor** de Expo/React Native activo si lo habilitas desde el menú de desarrollo.
4. **Captura 4 — Modo `FlatList (Optimizado)` al cargar:**
   - Con el selector superior en **FlatList (Optimizado)**, mostrando la carga inicial y un elemento seleccionado (borde resaltado).
5. **Captura 5 — Modo `FlatList (Optimizado)` durante/después de scroll rápido:**
   - Tras deslizar rápidamente hacia el final de la lista (`SOL-100` a `SOL-120`), mostrando la fluidez y, si es posible, el **Performance Monitor** en pantalla.

---

## 5. Cuadro comparativo de observaciones y mediciones

> **Nota:** Completa la columna de mediciones con los valores reales observados en tu dispositivo (por ejemplo usando el *Perf Monitor* de React Native: UI FPS, JS FPS, RAM). No se incluyen cifras inventadas.

| Criterio de evaluación | Implementación Inicial (`ScrollView`) | Implementación Optimizada (`FlatList`) |
| :--- | :--- | :--- |
| **Estrategia de renderizado** | Renderiza los 120 elementos de golpe al montar la pantalla. | Renderiza bajo demanda según la ventana visible (`initialNumToRender={12}`). |
| **Identificadores de elementos** | `key={item.id}` en `.map()`. | `keyExtractor={(item) => item.id}` estable y memoizado. |
| **Control de re-renders** | Sin virtualización; todos los hijos permanecen montados. | `React.memo` en `TarjetaSolicitud` + `useCallback` en `renderItem` y `onPress`. |
| **Cálculo de layout** | Calculado para los 120 elementos al inicio. | Precalculado con `getItemLayout` (altura fija de `106px` por ítem). |
| **Comportamiento en carga inicial** | *(Anotar observación en dispositivo: ej. ligera demora / instantánea)* | *(Anotar observación en dispositivo: ej. carga inmediata)* |
| **Fluidez durante scroll rápido** | *(Anotar observación en dispositivo: ej. tirones / fluido)* | *(Anotar observación en dispositivo: ej. fluido sin saltos)* |
| **FPS observados (UI / JS)** | *(Medición real en tu dispositivo)* | *(Medición real en tu dispositivo)* |
| **Uso de memoria (RAM)** | *(Medición real en tu dispositivo)* | *(Medición real en tu dispositivo)* |
