# 🚀 QUICK START: IA GENÉTICA - Dilema del Prisionero

## ✅ TODO ESTÁ LISTO

**FASE 1 COMPLETADA:** Motor de Algoritmo Genético implementado

---

## 🧪 PRUEBA INMEDIATA (2 minutos)

### Paso 1: Abre el test aislado

```
1. Asegúrate que el servidor está corriendo:
   → Ejecuta: iniciar-servidor-puerto-8080.bat
   
2. En navegador ve a:
   → http://localhost:8080/genetic_test.html
```

### Paso 2: Inicia la evolución

```
1. Verás una interfaz oscura con botones azules
2. Haz click en: ▶ START
3. Observa:
   - Gráficos actualizándose en tiempo real
   - Generación incrementando
   - Fitness (max/avg/min) evolucionando
   - Log de eventos abajo
```

### Paso 3: Experimenta con parámetros

```
Mientras corre la evolución:
- Mueve el slider de VELOCIDAD para acelerar/desacelerar
- Mueve el slider de MUTACIÓN para ver diferentes comportamientos
- Haz click en ⏸ PAUSE para congelar
- Haz click en ▶ START de nuevo para reanudar
- Haz click en ↻ RESET para empezar de cero
```

### Paso 4: Exporta estadísticas

```
1. Deja que corra ~50 generaciones
2. Haz click en: 📊 EXPORT STATS
3. Se descarga un archivo JSON con toda la historia de evolución
4. (Puedes analizarlo en Excel o Python)
```

---

## 📊 QUÉ OBSERVARÁS

### Gráfico esperado:

```
Max Fitness (azul) ─────────────────→ Sube hacia ~150
Avg Fitness (verde) ───────────────→ Sube hacia ~120
Min Fitness (rojo) ─────────────────→ Sube desde ~20

X = Generación (0, 10, 20, 30...)
Y = Fitness (payoff total)
```

### Comportamiento típico:

```
Gen 1-5:   Mucho ruido, baja diversidad
Gen 5-20:  Mejora rápida (red fitness curve)
Gen 20+:   Estabilización/meseta
```

### Estadísticas en tiempo real:

```
Generation: 42
Max Fitness: 156.2
Min Fitness: 34.5
Avg Fitness: 98.7
Improvement: +1.2% (vs gen anterior)

Mejor Individuo (cromosoma):
[0][1][0][1][1][0][1][1][0][1]  ← 10 bits
```

---

## 🎮 TRES MODOS DE JUEGO PLANEADOS

### 1. TEST AISLADO ✅ LISTO
- **URL:** `genetic_test.html`
- **Uso:** Experimentar, entender evolución
- **Requisitos:** Solo navegador
- **Estado:** Completamente funcional

### 2. HUMANO vs IA LOCAL (Próximo)
- **Ubicación:** `Iterated.js` o `Tournament.js`
- **Concepto:** Tú juegas contra una IA genética
- **Ventaja:** IA se aprende tu estrategia en tiempo real
- **Estado:** Código listo, necesita integración en UI

### 3. BATALLA DISTRIBUIDA (FASE 3)
- **Concepto:** PC1 (IA1) vs PC2 (IA2) en red
- **Comunicación:** WebSockets en red local
- **Ventaja:** Cruzamiento cruzado, algoritmos coevolutivos
- **Estado:** Planeado, requiere servidor Node.js

---

## 📁 ARCHIVOS CREADOS

```
js/sims/
├── GeneticAlgorithm.js (NUEVO) - Motor genético
├── EvolutionUI.js (NUEVO) - Interfaz visual
├── PD.js (MODIFICADO) - Añadida integración Logic_genetic
├── Tournament.js (Sin cambios - listo para integración)
└── Iterated.js (Sin cambios - listo para integración)

Raíz/
├── genetic_test.html (NUEVO) - Test aislado
├── GENETIC_IMPLEMENTATION_GUIDE.md (NUEVO) - Documentación técnica
├── index.html (MODIFICADO) - Scripts agregados
└── iniciar-servidor-puerto-8080.bat
```

---

## 🔍 VERIFICAR QUE TODO FUNCIONA

### Test 1: Carga básica ✅
```
Abre: http://localhost:8080/genetic_test.html
Espera: 2-3 segundos
Verifica: Ves interfaz con botones azules
```

### Test 2: Evolución ✅
```
Click: ▶ START
Espera: 5-10 segundos
Verifica: Generación aumenta, fitness sube en gráfico
```

### Test 3: Parámetros dinámicos ✅
```
Mueve: Slider de "Speed"
Verifica: Generaciones corren más rápido/lento
Mueve: Slider de "Mutation"
Verifica: Cambio visible en curva de fitness
```

### Test 4: Exportar ✅
```
Click: 📊 EXPORT STATS
Verifica: Se descarga archivo JSON
Abre JSON: Ves generaciones con max/min/avg fitness
```

---

## 🛠️ INTEGRACIÓN PRÓXIMA (DESPUÉS DE PROBAR)

### Para integrar en Tournament.js:

```javascript
// Agregar al listado de agentes inicial
Tournament.INITIAL_AGENTS = [
  {strategy:"tft", count:3},
  {strategy:"all_d", count:3},
  {strategy:"genetic", count:3},  // ← NUEVO
  // ... resto
];

// Crear factory para "genetic"
AGENTS = {
  genetic: function() {
    return PD.createGeneticAgent({dnaLength: 10});
  },
  // ... resto
};
```

### Para integrar en Iterated.js:

```javascript
var geneticOpponent = PD.createGeneticAgent({dnaLength: 10});
PD.playRepeatedGame(humanPlayer, geneticOpponent, 20);
// La IA aprende conforme avanza el juego
```

---

## 📝 MATEMÁTICAS (Referencias)

### Cromosoma
```
ADN = [d₁, d₂, d₃, ..., d₁₀]
Donde: dᵢ ∈ {0=COOPERATE, 1=CHEAT}
Longitud: 10-20 bits (configurable)
```

### Fitness Function
```
F(i) = Σ(payoffs en torneos)
Máximo posible: ~150 (si gana siempre contra población)
Mínimo: ~20 (si pierde siempre)
```

### Operadores Genéticos
```
Mutación: p_m = 0.05 (5% flip por bit)
Cruzamiento: 2-point crossover
  Parent1: [1,0,1,|1,0,0,1,|0,1,1]
  Parent2: [0,1,0,|0,1,1,0,|1,1,0]
  Child:   [1,0,1,|0,1,1,0,|1,1]

Selección: Top 50% elite → reproducción
```

### Payoff Matrix (Confirmada en PD.js)
```
       Coopera  Traiciona
Coop.  3,3      0,5
Trai.  5,0      1,1
       R=3  T=5  S=0  P=1
```

---

## 🎯 HITOS COMPLETADOS

| Hito | Descripción | Estado |
|------|-------------|--------|
| Modelo matemático | Cromosoma + operadores | ✅ |
| GeneticIndividual | Clase individual | ✅ |
| Population | Gestión de población | ✅ |
| EvolutionEngine | Loop generacional | ✅ |
| Mutación | 5% probabilidad flip | ✅ |
| Cruzamiento | 2-point crossover | ✅ |
| Selección natural | Top 50% survival | ✅ |
| EvolutionUI | Gráficos tiempo real | ✅ |
| Panel de control | Sliders dinámicos | ✅ |
| genetic_test.html | Test completo | ✅ |
| Integración PD.js | Logic_genetic wrapper | ✅ |
| Documentación | Guía técnica | ✅ |

---

## ⚠️ NOTA IMPORTANTE

**No es necesario modificar `index.html` manualmente**, ya lo hemos hecho. Los nuevos scripts se cargan automáticamente:
- `js/sims/GeneticAlgorithm.js`
- `js/sims/EvolutionUI.js`

---

## 🔧 DEBUGGING (Si algo no funciona)

### "No veo genetic_test.html"
```
✓ Verifica: ¿Existe c:\Users\edenb\Desktop\MODULAR\trust-gh-pages\genetic_test.html?
✓ Verifica: ¿El servidor está corriendo en puerto 8080?
✓ Intenta: Ctrl+F5 (reload sin cache)
```

### "El gráfico no actualiza"
```
✓ Abre Console (F12)
✓ Verifica: ¿Hay errores JS?
✓ Verifica: ¿minpubsub.js cargó?
✓ Verifica: ¿GeneticAlgorithm.js cargó?
```

### "Fitness no sube"
```
✓ Verifica: Fitness puede bajar en cambios de parámetros
✓ Intenta: Resetear y volver a empezar
✓ Espera: Primeras 10 generaciones son caóticas
```

### "Al exportar, JSON está vacío"
```
✓ Espera: Al menos 5 generaciones completas
✓ Intenta: Haz click EXPORT STATS después de ↻ generaciones
```

---

## 📞 PASOS SIGUIENTES

### INMEDIATO (Hoy):
1. Prueba `genetic_test.html`
2. Observa la evolución funcionando
3. Experimenta con parámetros
4. Entiende el modelo

### CORTO PLAZO (Próximos días):
1. Integra IA genética en `Tournament.js`
2. Prueba "Humano vs IA Local"
3. Documenta comportamientos emergentes

### MEDIO PLAZO (Semana 2):
1. Implementa WebSockets (FASE 3)
2. Crea servidor Node.js
3. Prueba batalla distribuida entre 2 máquinas

### LARGO PLAZO (Semana 3):
1. Mejora visualización (PIXI.js peeps animados)
2. Pulido y errores
3. Demo final

---

## 📊 MÉTRICAS A OBSERVAR

```
Fitness promedio por generación:
  Gen 1: 45.2
  Gen 10: 78.5 (+73%)
  Gen 30: 105.3 (+34%)
  Gen 50: 110.8 (+5%)
  
Patrón esperado: Rápida mejora inicial, luego estabilización
```

---

## 🎓 PARA LA PRESENTACIÓN ACADÉMICA

**Demuestra:**
1. Motor genético evoluciona estrategias
2. Fitness mejora cada generación
3. Selección natural funciona
4. Mutación introduce diversidad
5. Cruzamiento combina genes efectivos

**Métricas:**
- Generación: N
- Fitness máximo: X
- Fitness promedio: Y
- Mejora: Z%
- Cromosoma ganador: [...]

---

**¡LISTO PARA EMPEZAR!** 🚀

Abre `http://localhost:8080/genetic_test.html` y haz click en ▶ START

---

Última actualización: 2026-04-24
Versión: 1.0
