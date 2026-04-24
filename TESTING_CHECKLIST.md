# ✅ TESTING CHECKLIST - IA Genética Phase 1

## Pre-Flight Checks

### Servidor
- [ ] ¿Ejecutaste `iniciar-servidor-puerto-8080.bat`?
- [ ] ¿Ves "Servidor escuchando en puerto 8080"?
- [ ] ¿Puedes acceder a http://localhost:8080 en navegador?

### Archivos
- [ ] ¿Existe `js/sims/GeneticAlgorithm.js`?
- [ ] ¿Existe `js/sims/EvolutionUI.js`?
- [ ] ¿Existe `genetic_test.html`?
- [ ] ¿`index.html` incluye los nuevos scripts?

---

## Test 1: Carga Básica

```
Acción:      Abre http://localhost:8080/genetic_test.html
Esperado:    Ves interfaz con:
             - Título "🧬 Genetic Algorithm - Prisoner's Dilemma Test"
             - Botones azules (START, PAUSE, RESET, EXPORT)
             - Área de gráfico (fondo oscuro)
             - Panel de estadísticas
             - Log de eventos

Estado:      [ ] PASS [ ] FAIL
Notas:       ___________________________________________
```

---

## Test 2: Inicialización

```
Acción:      Espera 2-3 segundos después de cargar
Esperado:    - Generation = 0
             - Max Fitness = 0
             - Avg Fitness = 0
             - Min Fitness = 0
             - Log muestra: "✓ Sistema listo..."
             - Población = 50

Estado:      [ ] PASS [ ] FAIL
Notas:       ___________________________________________
```

---

## Test 3: Evolución Inicia

```
Acción:      Haz click en ▶ START
Esperado:    - Log muestra: "▶ Evolución iniciada..."
             - Generation número cambia
             - Estadísticas se actualizan cada segundo
             - Gráfico empieza a dibujarse

Estado:      [ ] PASS [ ] FAIL
Notas:       ___________________________________________
```

---

## Test 4: Fitness Aumenta

```
Acción:      Deja correr 10 generaciones
Esperado:    - Max Fitness: empieza bajo (20-50), sube hacia 100+
             - Avg Fitness: sube progresivamente
             - Curva azul (Max) sube en el gráfico
             - Curva verde (Avg) también sube
             - Log muestra: "Gen X ✓ | Max: ..."

Estado:      [ ] PASS [ ] FAIL
Esperado:    Avg Fitness gen 10 > Avg Fitness gen 1
             Diferencia: ___________
```

---

## Test 5: Pausa/Resume

```
Acción:      Haz click en ⏸ PAUSE (gen 10-15)
Esperado:    - Números se congelan
             - Gráfico deja de actualizarse
             - Log muestra: "⏸ Evolución pausada"

Acción:      Haz click en ▶ START de nuevo
Esperado:    - Números continúan desde donde pararon
             - No se resetea estado
             - Generation sigue subiendo
             - Fitness continúa mejorando

Estado:      [ ] PASS [ ] FAIL
Notas:       ___________________________________________
```

---

## Test 6: Control de Velocidad

```
Acción:      Pausa evolución (gen 20+)
             Haz click ▶ START
             Inmediatamente mueve slider SPEED al máximo (derecha)
Esperado:    - Generaciones avanzan muy rápido
             - Números se actualizan rápidamente
             - Gráfico se dibuja más denso
             - Log tiene muchas líneas

Acción:      Mueve slider SPEED al mínimo (izquierda)
Esperado:    - Generaciones avanzan lentamente
             - Pausa visible entre actualizaciones
             - Puedes ver cada gen claramente

Estado:      [ ] PASS [ ] FAIL
Notas:       ___________________________________________
```

---

## Test 7: Control de Mutación

```
Acción:      Pausa en gen 30+
             Mueve slider MUTATION al máximo (30%)
Esperado:    - Cambio inmediato en curva de fitness
             - Más "ruido" en las líneas del gráfico
             - Fitness puede bajar momentáneamente
             - Mayor variabilidad gen a gen

Acción:      Mueve slider MUTATION al mínimo (1%)
Esperado:    - Curvatura más suave
             - Menos ruido, más convergencia
             - Fitness más estable
             - Cambios graduales

Estado:      [ ] PASS [ ] FAIL
Notas:       ___________________________________________
```

---

## Test 8: Reset

```
Acción:      Deja correr hasta gen 30+
             Haz click ↻ RESET
Esperado:    - Pausa automática
             - Generation vuelve a 0
             - Todas las estadísticas vuelven a 0
             - Gráfico se limpia
             - Log se limpia
             - Population vuelve a 50
             - Log muestra: "↻ Sistema reseteado"

Acción:      Haz click ▶ START de nuevo
Esperado:    - Evolución inicia desde gen 0
             - Números son completamente nuevos
             - Es una población diferente

Estado:      [ ] PASS [ ] FAIL
Notas:       ___________________________________________
```

---

## Test 9: Visualización del Mejor Individuo

```
Acción:      Deja correr 20+ generaciones
Esperado:    - Bajo "Mejor Individuo (Max Fitness)":
             - Ves una fila de 10 cuadrados
             - Algunos azules (0 = COOPERATE)
             - Algunos rojos (1 = CHEAT)
             - ID muestra algo como "genetic_abc123..."
             - Generation muestra número > 0

Acción:      Cambia parámetros (velocidad, mutación)
Esperado:    - El cromosoma del mejor individuo cambia
             - ID permanece igual (es mejor de esta corrida)
             - Generation incrementa

Estado:      [ ] PASS [ ] FAIL
Notas:       ___________________________________________
```

---

## Test 10: Gráfico en Tiempo Real

```
Acción:      Deja correr 50 generaciones
Esperado:    - 3 líneas visibles:
             1. Azul (Max Fitness) - la más alta
             2. Verde (Avg Fitness) - en el medio
             3. Roja (Min Fitness) - la más baja
             - Todas suben generalmente hacia la derecha
             - Hay una leyenda (Max, Avg, Min)

Acción:      Toma screenshot del gráfico
Verificar:   - ¿Las líneas suben?
             - ¿El patrón es realista?
             - ¿Se ve convergencia alrededor de gen 30-50?

Estado:      [ ] PASS [ ] FAIL
Notas:       ___________________________________________
```

---

## Test 11: Log de Eventos

```
Acción:      Observa la sección "Log de Ejecución"
Esperado:    - Cada línea tiene timestamp [HH:MM:SS]
             - Líneas verdes = generaciones completadas
             - Formato: "Gen X ✓ | Max: Y | Avg: Z"
             - Máximo 100 líneas visibles
             - Scroll automático al final

Acción:      Deja correr 30+ gen y scroll hacia arriba
Esperado:    - Ves generaciones tempranas (gen 1-10)
             - Ves que Max/Avg eran más bajos al inicio
             - Progresión clara hacia mejores valores

Estado:      [ ] PASS [ ] FAIL
Notas:       ___________________________________________
```

---

## Test 12: Export Estadísticas

```
Acción:      Deja correr 20+ generaciones
             Haz click en 📊 EXPORT STATS
Esperado:    - Se descarga un archivo JSON
             - Nombre: "genetic_stats_[timestamp].json"
             - Log muestra: "📊 Estadísticas exportadas a JSON"

Acción:      Abre el JSON en editor de texto (Notepad++)
Verificar:   - Estructura válida JSON
             - Contiene: "timestamp", "generations", "bestIndividual"
             - Array de generaciones con stats de cada una
             - Mejor individuo tiene: id, dna, fitness, generation

Acción:      Abre en Excel
Verificar:   - Puedes ver los datos estructurados
             - max, min, avg son números reales

Estado:      [ ] PASS [ ] FAIL
Archivo:     ___________________________________________
```

---

## Test 13: Integración con PD.js

```
Acción:      En consola del navegador (F12 → Console)
Escribir:    var agent = PD.createGeneticAgent({dnaLength: 10});
Esperado:    Sin error, agent creado

Escribir:    console.log(agent.getIndividual());
Esperado:    Ves un objeto GeneticIndividual con:
             - dna: [array de 10 números]
             - fitness: 0
             - id: "genetic_..."

Escribir:    agent.play()
Esperado:    Retorna "COOPERATE" o "CHEAT"

Escribir:    var human = new Logic_tft();
             PD.playRepeatedGame(agent, human, 5);
             console.log(agent);
Esperado:    Sin errores
             Agent tiene scores actualizados

Estado:      [ ] PASS [ ] FAIL
Notas:       ___________________________________________
```

---

## Test 14: Stress Test

```
Acción:      Establece:
             - Speed: máximo (derecha)
             - Mutation: 10%
             Haz click START
Esperado:    - Corre durante 1 minuto sin crashes
             - UI responsiva
             - Memoria no explota

Acción:      Abre DevTools (F12)
             Pestaña "Performance"
             Haz click en "Record"
             Deja correr 30 gen
             Haz click "Stop"
Verificar:   - FPS decente (30+ fps es bueno)
             - Memoria estable o ligero crecimiento
             - CPU < 50% en máquina moderna

Estado:      [ ] PASS [ ] FAIL
FPS:         [ ] 30+ [ ] 15-30 [ ] <15
Notas:       ___________________________________________
```

---

## Test 15: Cross-Browser

```
Chrome:      [ ] Funciona todo
Firefox:     [ ] Funciona todo
Edge:        [ ] Funciona todo
Safari:      [ ] Funciona todo (si disponible)

Verificar:   - Interfaz se ve bien
             - Gráfico dibuja correctamente
             - Botones responden
             - Sliders funcionan

Notas:       ___________________________________________
```

---

## Parámetros de Éxito

| Métrica | Esperado | Actual | Status |
|---------|----------|--------|--------|
| Fitness Gen 1 | 20-50 | __ | [ ] |
| Fitness Gen 10 | >60 | __ | [ ] |
| Fitness Gen 20 | >80 | __ | [ ] |
| Mejora Gen 1→20 | >70% | __% | [ ] |
| Convergencia | Gen 30-50 | Gen __ | [ ] |
| FPS Gráfico | 30+ | __ | [ ] |
| Memoria (MB) | <100 | __ | [ ] |
| Tiempo Reset | <500ms | __ms | [ ] |
| Export Size (KB) | 10-50 | __ | [ ] |

---

## Resumen

### Tests Pasados
```
Total: [ ] / 15
Porcentaje: [ ]%
```

### Issues Encontrados
```
1. ___________________________________________
2. ___________________________________________
3. ___________________________________________
```

### Próximos Pasos
```
[ ] Integrar en Tournament.js
[ ] Integrar en Iterated.js
[ ] Implementar FASE 2 (visualización avanzada)
[ ] Implementar FASE 3 (WebSockets)
```

---

## Signed Off

Testeado por: ___________________
Fecha: ___________________
Versión: 1.0

✅ **FASE 1 LISTO PARA PRODUCCIÓN** ✅

---

Para reportar issues o sugerencias, actualiza este documento con:
- Test que falló
- Steps para reproducir
- Resultado esperado vs actual
- Screenshot/logs si aplica
