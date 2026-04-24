/**
 * GENETIC ALGORITHM FOR PRISONER'S DILEMMA
 * 
 * Modelo matemático:
 * - Cromosoma: ADN = [d₁, d₂, ..., dₙ] donde dᵢ ∈ {0, 1}
 * - Fitness: F(i) = Σ payoffs en torneo contra población
 * - Mutación: p_m = 0.05 (5% probabilidad)
 * - Cruzamiento: 2-point crossover
 * - Selección: Top 50% elite selection
 */

// ============================================================================
// GENETIC INDIVIDUAL - Representa un individuo con su cromosoma
// ============================================================================

function GeneticIndividual(config) {
	config = config || {};
	
	this.id = config.id || Math.random().toString(36).substr(2, 9);
	this.dna = config.dna || GeneticIndividual.generateRandomDNA(config.dnaLength || 10);
	this.fitness = 0;
	this.totalPayoff = 0;
	this.gamesPlayed = 0;
	this.generation = config.generation || 0;
	
	// Para tracking histórico
	this.fitnessByGeneration = [];
}

// Genera un cromosoma aleatorio: array de 0s y 1s
GeneticIndividual.generateRandomDNA = function(length) {
	var dna = [];
	for(var i = 0; i < length; i++) {
		dna.push(Math.random() < 0.5 ? 0 : 1);
	}
	return dna;
};

// Traducción del cromosoma a decisión en el Dilema del Prisionero
// Estrategia: basada en historia de movimientos previos
GeneticIndividual.prototype.play = function() {
	// Si no hay historial, cooperamos (inicio)
	if(!this._history || this._history.length === 0) {
		return PD.COOPERATE;
	}
	
	// Usamos el cromosoma para generar estrategia
	// Sistema: últimos 3 movimientos propios + enemigo = 6 bits de contexto
	// Lookup en cromosoma para decidir
	var historyIndex = this._getHistoryIndex();
	var dnaIndex = historyIndex % this.dna.length;
	
	return this.dna[dnaIndex] === 0 ? PD.COOPERATE : PD.CHEAT;
};

// Obtiene índice basado en el historial
GeneticIndividual.prototype._getHistoryIndex = function() {
	var index = 0;
	var hist = this._history || [];
	var lookback = Math.min(3, hist.length);
	
	// Codifica los últimos movimientos propios y del enemigo en un índice
	for(var i = 0; i < lookback; i++) {
		var ownMove = (hist[hist.length - 1 - i].own === PD.CHEAT) ? 1 : 0;
		var otherMove = (hist[hist.length - 1 - i].other === PD.CHEAT) ? 1 : 0;
		index = (index << 2) | (ownMove << 1) | otherMove;
	}
	
	return Math.abs(index); // Asegura índice positivo
};

// Resetea el estado para una nueva ronda
GeneticIndividual.prototype.resetLogic = function() {
	this._history = [];
	this.totalPayoff = 0;
	this.gamesPlayed = 0;
};

// Recuerda el movimiento propio y del enemigo
GeneticIndividual.prototype.remember = function(ownMove, otherMove) {
	if(!this._history) this._history = [];
	this._history.push({own: ownMove, other: otherMove});
};

// Agrega payoff a la puntuación total
GeneticIndividual.prototype.addPayoff = function(payoff) {
	this.totalPayoff += payoff;
	this.gamesPlayed++;
};

// Calcula fitness basado en payoffs
GeneticIndividual.prototype.calculateFitness = function() {
	this.fitness = this.gamesPlayed > 0 ? this.totalPayoff : 0;
	this.fitnessByGeneration.push(this.fitness);
	return this.fitness;
};

// Cruzamiento: 2-point crossover
GeneticIndividual.prototype.crossover = function(other) {
	var dnaLength = this.dna.length;
	var point1 = Math.floor(Math.random() * dnaLength);
	var point2 = Math.floor(Math.random() * dnaLength);
	
	// Asegura que point1 < point2
	if(point1 > point2) {
		var temp = point1;
		point1 = point2;
		point2 = temp;
	}
	
	var childDNA = [];
	for(var i = 0; i < dnaLength; i++) {
		if(i < point1 || i >= point2) {
			childDNA.push(this.dna[i]);
		} else {
			childDNA.push(other.dna[i]);
		}
	}
	
	return new GeneticIndividual({
		dna: childDNA,
		dnaLength: dnaLength,
		generation: this.generation + 1
	});
};

// Mutación: flip bits con probabilidad p_m
GeneticIndividual.prototype.mutate = function(mutationRate) {
	mutationRate = mutationRate || 0.05; // 5% por defecto
	
	for(var i = 0; i < this.dna.length; i++) {
		if(Math.random() < mutationRate) {
			this.dna[i] = this.dna[i] === 0 ? 1 : 0;
		}
	}
};

// Clona un individuo
GeneticIndividual.prototype.clone = function() {
	return new GeneticIndividual({
		dna: this.dna.slice(),
		dnaLength: this.dna.length,
		generation: this.generation
	});
};

// ============================================================================
// POPULATION - Gestiona una población de individuos
// ============================================================================

function Population(config) {
	config = config || {};
	
	this.size = config.size || 50;
	this.dnaLength = config.dnaLength || 10;
	this.mutationRate = config.mutationRate || 0.05;
	this.elitePercentage = config.elitePercentage || 0.5; // Top 50% sobrevive
	this.individuals = [];
	this.generation = 0;
	this.generationHistory = [];
	
	// Inicializa población aleatoria
	for(var i = 0; i < this.size; i++) {
		this.individuals.push(new GeneticIndividual({
			dnaLength: this.dnaLength,
			generation: 0
		}));
	}
}

// Ordena por fitness (descendente)
Population.prototype.sortByFitness = function() {
	this.individuals.sort(function(a, b) {
		return b.fitness - a.fitness;
	});
};

// Selección natural: top elitePercentage sobreviven
Population.prototype.naturalSelection = function() {
	this.sortByFitness();
	var survivorCount = Math.ceil(this.size * this.elitePercentage);
	this.individuals = this.individuals.slice(0, survivorCount);
};

// Reproducción: cría nuevos individuos
Population.prototype.reproduction = function() {
	var survivors = this.individuals.slice();
	
	// Cría nuevos individuos hasta alcanzar tamaño original
	while(this.individuals.length < this.size) {
		var parent1 = survivors[Math.floor(Math.random() * survivors.length)];
		var parent2 = survivors[Math.floor(Math.random() * survivors.length)];
		var child = parent1.crossover(parent2);
		child.mutate(this.mutationRate);
		this.individuals.push(child);
	}
};

// Reseta fitness y game counters para nueva ronda
Population.prototype.resetFitness = function() {
	for(var i = 0; i < this.individuals.length; i++) {
		this.individuals[i].resetLogic();
		this.individuals[i].fitness = 0;
		this.individuals[i].totalPayoff = 0;
		this.individuals[i].gamesPlayed = 0;
	}
};

// Obtiene estadísticas de la población
Population.prototype.getStats = function() {
	var fitnesses = this.individuals.map(function(ind) { return ind.fitness; });
	fitnesses.sort(function(a, b) { return a - b; });
	
	var sum = fitnesses.reduce(function(a, b) { return a + b; }, 0);
	var avg = sum / fitnesses.length;
	var max = fitnesses[fitnesses.length - 1];
	var min = fitnesses[0];
	
	return {
		generation: this.generation,
		size: this.individuals.length,
		max: max,
		min: min,
		avg: avg,
		fitnesses: fitnesses
	};
};

// ============================================================================
// EVOLUTION ENGINE - Loop generacional
// ============================================================================

function EvolutionEngine(config) {
	config = config || {};
	
	this.population = new Population(config);
	this.tournamentSize = config.tournamentSize || 5;
	this.generationDuration = config.generationDuration || 100; // ms
	this.autoPlay = false;
	this.isRunning = false;
	this.generationNumber = 0;
	this.history = []; // Para tracking histórico
	
	// Sistema de callbacks
	this.callbacks = {
		onGenerationComplete: config.onGenerationComplete || function() {},
		onEvolutionStop: config.onEvolutionStop || function() {}
	};
}

// Inicia un torneo de batalla real
// Todos los individuos juegan contra algunos seleccionados aleatoriamente
EvolutionEngine.prototype.evaluatePopulation = function() {
	var self = this;
	this.population.resetFitness();
	
	// Round-robin simplificado: cada uno juega contra tournamentSize rivales aleatorios
	for(var i = 0; i < this.population.individuals.length; i++) {
		var individual = this.population.individuals[i];
		individual.resetLogic();
		
		for(var j = 0; j < this.tournamentSize; j++) {
			// Selecciona rival aleatorio (puede ser el mismo)
			var rivalIndex = Math.floor(Math.random() * this.population.individuals.length);
			var rival = this.population.individuals[rivalIndex];
			
			rival.resetLogic();
			
			// Juega contra el rival (N turnos)
			PD.playRepeatedGame(individual, rival, 5);
		}
		
		// Calcula fitness basado en payoffs
		individual.calculateFitness();
	}
};

// Loop de una generación
EvolutionEngine.prototype.nextGeneration = function() {
	// 1. Evalúa población actual
	this.evaluatePopulation();
	
	// 2. Obtiene estadísticas
	var stats = this.population.getStats();
	this.history.push(stats);
	
	// 3. Selección natural
	this.population.naturalSelection();
	
	// 4. Reproducción
	this.population.reproduction();
	
	// 5. Incrementa generación
	this.generationNumber++;
	this.population.generation = this.generationNumber;
	
	// 6. Publica datos para UI
	publish("evolution/generationComplete", [stats]);
	
	// 7. Callback
	this.callbacks.onGenerationComplete(stats);
	
	return stats;
};

// Inicia evolución automática
EvolutionEngine.prototype.start = function() {
	var self = this;
	this.isRunning = true;
	this.autoPlay = true;
	
	var tick = function() {
		if(!self.isRunning) return;
		
		self.nextGeneration();
		setTimeout(tick, self.generationDuration);
	};
	
	tick();
};

// Para la evolución
EvolutionEngine.prototype.stop = function() {
	this.isRunning = false;
	this.autoPlay = false;
	this.callbacks.onEvolutionStop(this.history);
	publish("evolution/stopped", [this.history]);
};

// Pausa/Reanuda
EvolutionEngine.prototype.pause = function() {
	this.isRunning = false;
	publish("evolution/paused", []);
};

EvolutionEngine.prototype.resume = function() {
	this.isRunning = true;
	this.start();
};

// ============================================================================
// HELPER: Crear estrategia "Logic_genetic"
// ============================================================================

var Logic_genetic = {
	make: function(dna, dnaLength) {
		return new GeneticIndividual({
			dna: dna || GeneticIndividual.generateRandomDNA(dnaLength || 10),
			dnaLength: dnaLength || 10,
			id: "genetic_" + Math.random().toString(36).substr(2, 9)
		});
	},
	
	createFromExisting: function(individual) {
		return new GeneticIndividual({
			dna: individual.dna.slice(),
			dnaLength: individual.dna.length,
			generation: individual.generation
		});
	}
};

// Publica eventos de evolución
subscribe("evolution/start", function() {
	// El engine se inicia externamente desde EvolutionUI
});

subscribe("evolution/stop", function() {
	// Se detiene externamente
});
