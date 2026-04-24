# Reporte de Cumplimiento — Especificación DPI

## Sistema: The Evolution of Trust (Adaptación DPI)

**Fecha:** Marzo 2026  
**Versión del sistema:** modular  
**Documento para:** Ingenieros biomédicos, mecatrónicos y stakeholders del proyecto  

---

## 1. Resumen ejecutivo

El presente documento describe el estado de cumplimiento del sistema de experimentación del **Dilema del Prisionero Iterado (DPI)** respecto a la especificación técnica definida en:

- Requisitos Funcionales Críticos (RF1–RF8)
- Parámetros de sesión experimental
- Esquema de exportación CSV
- Definición de eventos experimentales
- Requisitos de sincronización para análisis de potenciales relacionados con eventos (ERPs)

El objetivo de este análisis es verificar el grado de implementación actual del sistema, así como identificar los componentes pendientes para cumplir completamente la especificación experimental.

### Estado general de cumplimiento

| Categoría | Cumple | Parcial | No cumple |
|-----------|--------|---------|-----------|
| Requisitos Funcionales (RF1–RF8) | 4 | 4 | 0 |
| Parámetros de sesión | 6 | 1 | 1 |
| Esquema CSV / Validador | 2 | 2 | 0 |
| Eventos experimentales (01–51) | — | — | 4 tipos faltantes |
| Sincronización TTL ±1 ms | 0 | 0 | 1 |

### Conclusión general

El sistema cumple con la mayor parte de los requisitos relacionados con **ejecución experimental, registro de eventos y exportación de datos**. Sin embargo, no cumple con los requisitos de **integración neurofisiológica**, específicamente:

- Video introductorio con marcas de evento
- Integración con sistemas EEG
- Sincronización por triggers TTL con precisión ±1 ms

Por lo tanto, el sistema es **funcional para análisis conductual**, pero requiere **modificaciones de hardware y sincronización** para estudios con ERPs.

---

## 2. Requisitos funcionales críticos (RF1–RF8)

### RF1 — Video introductorio con registro de eventos

| | |
|--|--|
| **Estado** | No cumple |
| **Descripción del requisito** | Reproducir un video introductorio que incluya registro de marcas temporales para sincronización con bioseñales (EEG). |
| **Implementación actual** | No existe video introductorio. Las instrucciones se presentan únicamente en formato textual. No se registran los eventos: INSTR_VIDEO_ON (08), INSTR_VIDEO_OFF (09), INSTR_ON (10), INSTR_OFF (11). |
| **Impacto** | No es posible sincronizar la fase de instrucciones con señales EEG o ECG. |

---

### RF2 — Presupuesto temporal de 6 segundos por ensayo

| | |
|--|--|
| **Estado** | Cumple parcialmente |
| **Descripción del requisito** | Cada ensayo debe seguir la siguiente estructura temporal: |

| Fase | Tiempo (requisito) |
|------|---------------------|
| Decisión | 2 s |
| Feedback | 3 s |
| ITI | 1 s |

| Fase | Implementación actual |
|------|------------------------|
| Decisión | 5 s (modo DPI completo) |
| Feedback | 3 s |
| ITI | 1 s |

| **Impacto** | El sistema permite mayor tiempo de reacción para el participante, lo cual modifica ligeramente el diseño temporal original del experimento. |

---

### RF3 — Registro preciso de eventos de decisión

| | |
|--|--|
| **Estado** | Cumple parcialmente |
| **Descripción del requisito** | Registrar eventos DECISION_ON, CHOICE_HUMAN y CHOICE_COMP con precisión ≥ 1 ms. |
| **Implementación actual** | Se utiliza `Date.now()`. Resolución aproximada: ~1 ms en algunos navegadores; 4–10 ms en condiciones típicas. |
| **Impacto** | Adecuado para análisis conductual, pero posiblemente insuficiente para análisis ERP de alta resolución. |

---

### RF4 — Estrategias del agente con latencia humana

| | |
|--|--|
| **Estado** | Cumple |
| **Implementación** | El sistema permite seleccionar estrategias del agente: Copia, Siempre coopera, Siempre traiciona, Balanceador y estrategias personalizadas según configuración. La latencia del agente es configurable entre **400 ms y 2200 ms**. |
| **Impacto** | Simula tiempos de reacción humanos de manera realista. |

---

### RF5 — Presentación de resultados del ensayo

| | |
|--|--|
| **Estado** | Cumple |
| **Eventos registrados** | OUTCOME_ON (50), OUTCOME_OFF (51). |
| **Implementación** | El sistema muestra resultado del ensayo (CC, CT, TC, TT), puntos obtenidos y actualización del puntaje acumulado. |

---

### RF6 — Exportación completa de datos en CSV

| | |
|--|--|
| **Estado** | Cumple |
| **Implementación** | El sistema exporta un archivo CSV con **17 columnas**, incluyendo eventos experimentales, decisiones, resultados, tiempos de reacción y puntajes acumulados. |
| **Uso posterior** | Permite análisis en Python, R, MATLAB, Excel u otras herramientas. |

---

### RF7 — Sincronización inicial y heartbeats

| | |
|--|--|
| **Estado** | Cumple parcialmente |

| Elemento | Estado |
|----------|--------|
| SYNC_T0 | Implementado |
| Heartbeats periódicos | No implementados |
| `timestamp_eeg_ms` | Columna presente; permanece vacía sin integración EEG |

| **Impacto** | No es posible detectar drift temporal entre sistemas ni integrar directamente con dispositivos EEG. |

---

### RF8 — Reanudación de sesión tras fallo

| | |
|--|--|
| **Estado** | Cumple |
| **Implementación** | `GameSaveManager` almacena progreso de sesión, eventos registrados y estado de la partida en **localStorage**. |
| **Impacto** | Permite reanudar sesiones experimentales sin pérdida de datos ante cierre o fallo del navegador. |

---

## 3. Parámetros de sesión experimental

| Parámetro | Requisito | Estado | Observaciones |
|-----------|-----------|--------|---------------|
| Ensayos por sesión | 240 | Cumple | 4 bloques × 60 ensayos (`DPI_FULL_SESSION = true`) |
| Distribución de resultados | Balanceada (~60 por resultado en sesión completa) | Cumple | Balanceador automático por bloque |
| Duración total | 30–40 min con descansos | Cumple | REST_ON/OFF entre bloques |
| Controles teclado | ← Cooperar / → Traicionar | Cumple | Implementado |
| Instrucciones GUI | Claras | Cumple | Texto en pantalla |
| Indicador de ronda | Visible | Cumple | Mostrado en pantalla |
| Feedback | Resultado y puntos | Cumple | Implementado |
| HUD monedas | Puntaje acumulado | Cumple | Scoreboard visible |
| Indicador sincronía EEG | Requerido | No cumple | No implementado |
| Indicador latencia agente | Visible para operador | Parcial | Solo en CSV, no en GUI |

---

## 4. Esquema CSV y validación

### 4.1 Columnas exportadas

| Columna | Descripción |
|---------|-------------|
| `timestamp_ms` | Tiempo desde inicio (ms) |
| `event_code` | Código de evento |
| `event_label` | Nombre del evento |
| `phase` | Fase experimental |
| `session_id` | Identificador de sesión |
| `block_num` | Número de bloque |
| `trial_num` | Número de ensayo |

| Columna | Descripción |
|---------|-------------|
| `choice` | Decisión del participante |
| `outcome` | Resultado del juego |
| `rt_ms` | Tiempo de reacción |
| `agent_strategy` | Estrategia del agente |
| `agent_latency_ms` | Latencia configurada |
| `payoff_human` | Puntos del participante |
| `payoff_agent` | Puntos del agente |
| `cumulative_human` | Puntaje acumulado |
| `timestamp_eeg_ms` | Marca EEG (si aplica) |
| *(columna resumen)* | Descripción legible del evento |

### 4.2 Validación automática

| Verificación | Estado |
|--------------|--------|
| Columnas obligatorias | Cumple |
| Tipos de datos | Parcial (definidos; no validados estrictamente al exportar) |
| Rangos permitidos | Parcial (principalmente `event_code` 1–51) |
| Secuencia temporal monótona | Cumple |
| Cobertura de eventos por ensayo | Cumple (40, 41, 42, 50, 51) |

---

## 5. Definición de eventos experimentales

| Código | Evento | Estado |
|--------|--------|--------|
| 01 | SYNC_T0 | Implementado |
| 08 | INSTR_VIDEO_ON | No implementado |
| 09 | INSTR_VIDEO_OFF | No implementado |
| 10 | INSTR_ON | No implementado |
| 11 | INSTR_OFF | No implementado |
| 12 | PILOT_ON | No implementado |
| 13 | PILOT_OFF | No implementado |
| 14 | REST_ON | Implementado |
| 15 | REST_OFF | Implementado |
| 20 | SESSION_ON | Implementado |
| 21 | SESSION_OFF | Implementado |
| 30 | BLOCK_ON | Implementado |
| 31 | BLOCK_OFF | Implementado |
| 40 | DECISION_ON | Implementado |
| 41 | CHOICE_HUMAN | Implementado |
| 42 | CHOICE_COMP | Implementado |
| 50 | OUTCOME_ON | Implementado |
| 51 | OUTCOME_OFF | Implementado |

---

## 6. Requisito crítico: sincronización TTL

**Requisito:** La sincronización entre los triggers TTL y los eventos de interfaz debe tener una precisión **±1 ms** para permitir análisis de potenciales relacionados con eventos (ERPs).

| | |
|--|--|
| **Estado** | No cumple |
| **Motivo** | El sistema es una aplicación web ejecutada en navegador, lo que impide: generación directa de pulsos TTL; control exacto del refresco de pantalla; comunicación directa con amplificadores EEG. |
| **Recomendación técnica** | Integrar hardware de generación de triggers (Arduino o puerto paralelo), middleware de sincronización (por ejemplo LSL) y sistema de estimulación con control temporal preciso. |

---

## 7. Información técnica del sistema

| Archivo | Función |
|---------|---------|
| `js/spec/DPISpec.js` | Especificación DPI, códigos de evento, exportación CSV |
| `js/slides/2_Slides_Iterated.js` | Lógica del juego iterado |
| `js/save/GameSaveManager.js` | Guardado de sesión |
| `js/spec/Balanceador.js` | Balance de resultados CC/CT/TC/TT |

**Configuración de sesión completa:** en `2_Slides_Iterated.js`, establecer `DPI_FULL_SESSION = true`.

**Exportación de datos:** en la interfaz, **Stats** → **Descargar CSV (DPI)**.

---

*Documento del proyecto DPI — The Evolution of Trust (adaptación modular).*
