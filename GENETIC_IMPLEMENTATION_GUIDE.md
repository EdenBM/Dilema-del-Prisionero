# 🧬 GUÍA DE IMPLEMENTACIÓN: IA GENÉTICA + DISTRIBUTED EVOLUTION

## ESTADO ACTUAL

✅ **FASE 1 COMPLETADA**: Motor de Algoritmo Genético
- `GeneticAlgorithm.js`: Clases fundamentales
  - `GeneticIndividual`: Individuo con cromosoma ADN
  - `Population`: Gestión de población
  - `EvolutionEngine`: Loop generacional
  
- `EvolutionUI.js`: Interfaz visual
  - Panel de control (START/PAUSE/STOP/RESET)
  - Gráficos en tiempo real (max/avg/min fitness)
  - Controles de parámetros dinámicos
  
- Integración en `PD.js`:
  - `Logic_genetic()`: Wrapper para GeneticIndividual
  - `PD.createGeneticAgent()`: Factory function
  
- Archivo de prueba: `genetic_test.html`
  - Test aislado sin interfaz compleja
  - Logging en tiempo real
  - Estadísticas exportables

---

## ARQUITECTURA DEL SISTEMA

### Modelo Matemático

```
CROMOSOMA (Genotipo):
  ADN = [d₁, d₂, d₃, ..., d₁₀]
  donde dᵢ ∈ {0 (COOPERATE), 1 (CHEAT)}
  
FUNCIÓN FITNESS:
  F(individuo) = Σ payoffs en torneos contra 5 rivales aleatorios
  
OPERADORES GENÉTICOS:
  • Mutación: p_m = 0.05 (5% flip de bits)
  • Cruzamiento: 2-point crossover
  • Selección: Top 50% elite selection
  
FLUJO GENERACIONAL:
  1. Evalúa población contra rivales
  2. Calcula fitness para cada individuo
  3. Selecciona top 50% (naturales survivors)
  4. Cría nuevos individuos por cruzamiento + mutación
  5. Repite hasta generación N
```

### Sistema de Reproducción

```javascript
// Cruzamiento de 2-puntos:
Parent1 DNA: [1,0,1,1,0,0,1,0,1,1]
Parent2 DNA: [0,1,0,0,1,1,0,1,1,0]
            Point1=3  Point2=7
            
Resultado:  [1,0,1 | 0,1,1,0 | 1,1]
                    ↑ Heredado de P2 ↑
```

### Sistema de Decisión

El cromosoma se traduce a acciones usando un **lookup table**:

```javascript
// Últimos 3 movimientos propios + enemigo = 6 bits
// Se mapean a índice en el cromosoma
var historyIndex = generateIndexFromHistory(last3Moves);
var action = dna[historyIndex % dna.length];
// 0 = COOPERATE, 1 = CHEAT
```

---

## CÓMO USAR: 3 MODOS DE JUEGO

### 1️⃣ TEST AISLADO (Sin interfaz principal)

**Archivo:** `genetic_test.html`

```bash
# Abre en navegador
http://localhost:8080/genetic_test.html
```

**Características:**
- ✓ Evolución en tiempo real
- ✓ Gráficos de fitness (max/avg/min)
- ✓ Control de parámetros (velocidad, mutación)
- ✓ Log de ejecución
- ✓ Exportar estadísticas a JSON

**Controles:**
```
▶ START     - Inicia evolución automática
⏸ PAUSE     - Pausa (sin resetear estado)
↻ RESET     - Resetea población a generación 0
📊 EXPORT   - Descarga JSON con estadísticas
```

---

### 2️⃣ HUMANO vs IA LOCAL (En una máquina)

**Código de integración:**

```javascript
// En Iterated.js o Tournament.js
var geneticAI = PD.createGeneticAgent({
  dnaLength: 10,
  generation: 0
});

// Usa exactamente como otro agente
PD.playRepeatedGame(humanPlayer, geneticAI, 5);
```

**Ventajas:**
- IA se adapta al estilo del jugador humano
- No requiere red ni servidor
- Rápido e inmediato

---

### 3️⃣ BATALLA DISTRIBUIDA (PC1 ↔ PC2)

**FASE 3 - PRÓXIMA: WebSocket**

**Arquitectura planeada:**

```
PC1 (Localhost:3001)
├─ EvolutionEngine (Población A)
├─ Evaluación local (15ms)
└─ WebSocket ←→ PC2
                  │
PC2 (Localhost:3002)
├─ EvolutionEngine (Población B)
├─ Evaluación local (15ms)
└─ WebSocket ←→ PC1

SINCRONIZACIÓN CADA GENERACIÓN:
1. PC1 + PC2 evalúan en paralelo
2. Intercambian top 10 ganadores
3. Cruzamiento cruzado
4. Mutación independiente
5. Siguiente generación
```

---

## ARCHIVOS GENERADOS

### 1. `js/sims/GeneticAlgorithm.js` (340 líneas)

**Clases principales:**

```javascript
// Individual
var ind = new GeneticIndividual({
  dnaLength: 10,
  generation: 0
});
ind.play()                    // Retorna COOPERATE o CHEAT
ind.remember(own, other)      // Almacena movimiento
ind.mutate(0.05)              // 5% probabilidad de flip
child = ind.crossover(other)  // 2-point crossover

// Population
var pop = new Population({
  size: 50,
  dnaLength: 10,
  mutationRate: 0.05
});
pop.naturalSelection()        // Top 50% sobrevive
pop.reproduction()            // Cría nuevos individuos
stats = pop.getStats()        // max, min, avg fitness

// Evolution Engine
var engine = new EvolutionEngine({
  size: 50,
  dnaLength: 10,
  tournamentSize: 5,
  generationDuration: 100
});
engine.start()                // Inicia loop automático
engine.nextGeneration()       // Una generación
engine.stop()                 // Para ejecución
```

---

### 2. `js/sims/EvolutionUI.js` (400+ líneas)

**Interfaz visual:**

```javascript
var ui = new EvolutionUI({
  engine: engine,
  x: 100,
  y: 100,
  width: 800,
  height: 600
});

// Controles automáticos via botones
// Gráficos actualizados en tiempo real
// Panel de estadísticas
// Sliders para parámetros
```

---

### 3. Integración en `PD.js`

```javascript
// Crear agente genético
var geneticAgent = PD.createGeneticAgent({
  dnaLength: 10
});

// O con cromosoma específico
var individual = new GeneticIndividual({
  dna: [0,1,0,1,1,0,1,1,0,1]
});
var agent = new Logic_genetic(individual);
```

---

### 4. `genetic_test.html` - Test Aislado

**Características:**
- No requiere interfaz principal
- Logging completo
- Exporta JSON con estadísticas
- Sirve como reference implementation

---

## PRÓXIMOS PASOS

### FASE 2: Visualización Avanzada (3-4 días)
- [ ] Integrar EvolutionUI en Tournament.js
- [ ] Mostrar población como "peeps" animados
- [ ] Gráficos 3D de distribución genética
- [ ] Heatmap de decisiones por contexto

### FASE 3: WebSockets (5-7 días)
- [ ] Servidor Node.js con `ws` package
- [ ] DistributedEvolution.js
- [ ] Sincronización entre máquinas
- [ ] Batalla de IAs distribuida
- [ ] Protocolo de intercambio de genes

### FASE 4: Pulido (2-3 días)
- [ ] Manejo de errores robusto
- [ ] Persistencia (localStorage/JSON)
- [ ] UI mejorada
- [ ] Demo para presentación
- [ ] Documentación completa

---

## TESTING

### Test 1: Verificar GeneticAlgorithm.js
```bash
Abre: genetic_test.html
Haz click: START
Espera: 10 generaciones
Verifica: Fitness aumenta monotónicamente
```

### Test 2: Verificar integración PD.js
```javascript
// En consola del navegador
var agent = PD.createGeneticAgent({dnaLength: 10});
var human = new Logic_tft();
PD.playRepeatedGame(agent, human, 5);
console.log(agent);  // Debe mostrar GeneticIndividual
```

### Test 3: Tournament con IA Genética
```javascript
// Próximamente en Tournament.js
var agents = [
  {strategy: "tft", count: 5},
  {strategy: "all_d", count: 5},
  {strategy: "genetic", count: 5}  // NUEVO
];
```

---

## CONFIGURACIÓN IMPORTANTE

### En `GeneticAlgorithm.js`

```javascript
// Parámetros editables
Population.prototype.mutationRate = 0.05;      // 5%
Population.prototype.elitePercentage = 0.5;   // Top 50%
EvolutionEngine.prototype.tournamentSize = 5; // Rivales/generación
EvolutionEngine.prototype.generationDuration = 100; // ms
```

### En `EvolutionUI.js`

```javascript
// Sliders para control en tiempo real
// Velocidad: 10-500 ms por generación
// Mutación: 1%-30%
// Los parámetros se aplican al engine en vivo
```

---

## DOCUMENTACIÓN TÉCNICA

### Eventos del Sistema (pub/sub)

```javascript
// Generación completada
subscribe("evolution/generationComplete", function(stats) {
  console.log("Gen", stats.generation, "Max Fitness:", stats.max);
});

// Evolución detenida
subscribe("evolution/stopped", function(history) {
  console.log("Evolucionó", history.length, "generaciones");
});

// Pausada
subscribe("evolution/paused", function() {
  console.log("Paused");
});
```

### Estructura de Stats

```javascript
{
  generation: 5,
  size: 50,
  max: 142.5,      // Máximo fitness en esta gen
  min: 23.1,       // Mínimo fitness
  avg: 87.3,       // Promedio
  fitnesses: [...]  // Array ordenado
}
```

---

## EJECUCIÓN RÁPIDA

```bash
# 1. Abre servidor (si no está corriendo)
cd c:\Users\edenb\Desktop\MODULAR\trust-gh-pages
iniciar-servidor-puerto-8080.bat

# 2. En navegador
http://localhost:8080/genetic_test.html

# 3. Haz click en START
# 4. Observa la evolución
# 5. Usa EXPORT STATS para descargar datos
```

---

## MATRIZ DE PAYOFFS (Confirmada)

```
Ambos Cooperan (CC):  Payoff = 3 cada uno
Tú Cooperas, El Traiciona: Tú 0, El 5 (sucker)
Tú Traicionas, El Coopera: Tú 5, El 0 (temptation)
Ambos Traicionan (DD):  Payoff = 1 cada uno (punishment)

Variable global: PD.PAYOFFS = {R:3, T:5, S:0, P:1}
```

---

## NOTAS IMPORTANTES

1. **Cromosoma vs Estrategia**: El cromosoma NO es una estrategia fija. Se interpreta dinámicamente basado en el historial de movimientos.

2. **Fitness no es linear**: Fitness depende de los rivales contra los que juega. Una población de 50% all_c vs 50% all_d tendrá diferentes payoffs que una población de 100% tft.

3. **Selección natural**: El top 50% de cada generación sobrevive. Los otros 50% se reemplazan con descendientes de los sobrevivientes.

4. **Inicialización**: Cada generación comienza con `resetLogic()` para olvidar partidas previas.

5. **Paralelización**: Para la FASE 3, la evaluación será paralela entre PC1 y PC2.

---

## PREGUNTAS FRECUENTES

**P: ¿Por qué 10 bits para el cromosoma?**
R: 10 bits = 1024 posibles índices de lookup. Suficiente para capturar paternos complejos sin ser computacionalmente costoso.

**P: ¿Se puede aumentar?**
R: Sí. Cambia `dnaLength` en `new Population()`. 20 bits = más estrategias posibles, pero más lento.

**P: ¿Cuánto tiempo para ver convergencia?**
R: 50-100 generaciones típicamente. El gráfico lo muestra claramente.

**P: ¿Fitness siempre aumenta?**
R: No garantizado. Puede bajar si la población pierde diversidad genética. Por eso existe mutación.

**P: ¿Cómo se exportan los datos?**
R: Click en "EXPORT STATS" → JSON con todas las generaciones, mejor individuo, etc.

---

**Generado:** 2026-04-24  
**Versión:** 1.0  
**Status:** FASE 1 ✅ | FASE 2 ⏳ | FASE 3 ⏳ | FASE 4 ⏳
