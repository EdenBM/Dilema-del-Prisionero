# 🎮 Cómo Iniciar el Juego "The Evolution of Trust"

## Opción 1: Usando el archivo .bat (MÁS FÁCIL) ⭐

1. **Doble clic en:** `iniciar-servidor.bat`
2. Se abrirá una ventana con el servidor
3. Abre tu navegador en: **http://localhost:8000**

## Opción 2: Usando Python directamente

1. Abre una terminal/PowerShell en la carpeta `trust-gh-pages`
2. Ejecuta:
   ```bash
   python -m http.server 8000
   ```
3. Abre tu navegador en: **http://localhost:8000**

## Opción 3: Usando Node.js (si lo tienes instalado)

1. Instala http-server:
   ```bash
   npm install -g http-server
   ```
2. En la carpeta `trust-gh-pages`, ejecuta:
   ```bash
   http-server -p 8000
   ```
3. Abre tu navegador en: **http://localhost:8000**

## Opción 4: Abrir directamente en el navegador (limitado)

⚠️ **NOTA:** Algunas características pueden no funcionar si abres `index.html` directamente. 
Es mejor usar un servidor HTTP.

## 🛑 Para Detener el Servidor

- Presiona **CTRL + C** en la ventana de la terminal

## 📊 Estadísticas

Una vez que inicies el juego, verás un botón **"📊 Stats"** en la esquina superior izquierda que mostrará:
- Tiempo de sesión
- Número de juegos y rondas
- Elecciones de cooperar/traicionar
- **Tiempo promedio de decisión** ⏱️ (nueva característica)
- Puntuaciones detalladas

## 💾 Exportar Datos

- **💾 Descargar Datos:** estadísticas en JSON (panel Stats).
- **📄 Descargar CSV (DPI):** registro de eventos según la especificación DPI (timestamps desde t0, códigos 01–51, decisión, resultado, payoffs). Útil para análisis y bioseñales.
- **✓ Validar CSV (DPI):** comprueba que el log de eventos cumple la especificación (timestamps monótonos, eventos por ensayo, etc.).

## 🎛️ Especificación DPI (todo implementado)

- **Cronometría:** 5 s de decisión por ronda; si no hay respuesta en 5 s se registra como **nulo** (choice NULL en CSV). Latencia agente 400–2200 ms (respuesta más humana, no simultánea).
- **Teclado (flechas):** **←** = Cooperar, **→** = Traicionar (solo cuando la ventana de decisión está activa), para ir lo más rápido posible.
- **Botón Siguiente:** antes de cada ronda aparece "Siguiente →"; al pulsarlo empieza la ventana de 5 s. El tiempo se mide solo durante esa ventana.
- **Menos estímulos:** `DPI_LOW_STIMULUS = true` quita sonidos y usa colores neutros (#999), solo animaciones básicas (tipo video).
- **RF8 (reanudar):** el log DPI y t0 se guardan con la partida; al reanudar se restauran.
- **Modo sesión DPI completa (240 ensayos, 4 bloques):** en `js/slides/2_Slides_Iterated.js` cambia `var DPI_FULL_SESSION = false;` a `true`. Entonces tendrás 4 bloques de 60 ensayos, descanso entre bloques (REST_ON/OFF), balanceador ~25 % por resultado (CC/CT/TC/TT) y fin de sesión a los 240 ensayos.

## 📄 Exportar CSV (formato presentación)

- En Stats: **"📄 Descargar CSV (DPI)"** descarga un CSV con columnas: `timestamp_ms`, `event_code`, `event_label`, `phase`, `session_id`, `block_num`, `trial_num`, `choice`, `outcome`, `rt_ms`, `agent_strategy`, `agent_latency_ms`, `payoff_human`, `payoff_agent`, `cumulative_human`, `timestamp_eeg_ms`. Es el formato de la especificación DPI para análisis y presentación.

## 🖥️ Sincronizar dos computadoras (tiempo lo más exacto posible)

Para que la toma de tiempo sea lo más exacta entre dos PCs (p. ej. participante + experimentador):

1. **Sincronizar reloj del sistema (NTP):** En Windows: Configuración → Hora e idioma → Sincronizar ahora. En ambas máquinas usar la misma fuente NTP (time.windows.com o pool.ntp.org) para que la hora sea la misma con precisión de ~decenas de ms en red local.
2. **t0 común:** El juego establece `t0` al iniciar la sesión (`DPISpec.establishT0()`). Si necesitas que ambas PCs compartan el mismo t0, una opción es que una PC muestre el t0 (p. ej. `Date.now()` o un código) y la otra lo introduzca al cargar, o usar un servidor que envíe "inicio" y ambas registren ese momento como t0.
3. **Misma red:** Mantener ambas en la misma red y con baja latencia para que NTP y cualquier señal de inicio compartida sean coherentes.
4. **Un solo navegador por sesión:** Para evitar desvíos, que la sesión de juego corra en una sola máquina; la otra puede usarse solo para registro o bioseñales, sincronizada por t0 y timestamp_ms del CSV.
