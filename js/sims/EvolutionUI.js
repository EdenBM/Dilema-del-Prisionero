/**
 * EVOLUTION UI - Visualización y control de la evolución genética
 * Mostrará:
 * - Gráfico de fitness (max, min, promedio)
 * - Panel de control (velocidad, parámetros)
 * - Estadísticas en tiempo real
 */

function EvolutionUI(config) {
	var self = this;
	
	config = config || {};
	this.id = config.id || "evolution-ui";
	this.engine = config.engine || null;
	this.x = config.x || 0;
	this.y = config.y || 0;
	this.width = config.width || 800;
	this.height = config.height || 600;
	
	// Crear contenedor principal
	this.dom = document.createElement("div");
	this.dom.id = this.id;
	this.dom.className = "evolution-ui";
	this.dom.style.position = "absolute";
	this.dom.style.left = this.x + "px";
	this.dom.style.top = this.y + "px";
	this.dom.style.width = this.width + "px";
	this.dom.style.height = this.height + "px";
	this.dom.style.background = "rgba(20, 20, 40, 0.95)";
	this.dom.style.border = "2px solid #4089DD";
	this.dom.style.borderRadius = "8px";
	this.dom.style.padding = "15px";
	this.dom.style.boxSizing = "border-box";
	this.dom.style.fontFamily = "monospace";
	this.dom.style.color = "#fff";
	this.dom.style.overflow = "hidden";
	this.dom.style.zIndex = "1000";
	
	// Canvas para el gráfico
	this.canvas = document.createElement("canvas");
	this.canvas.width = this.width - 30;
	this.canvas.height = this.height - 200;
	this.canvas.style.border = "1px solid #666";
	this.canvas.style.background = "#111";
	this.canvas.style.marginBottom = "10px";
	this.dom.appendChild(this.canvas);
	
	// Panel de control
	this.controlPanel = document.createElement("div");
	this.controlPanel.className = "evolution-controls";
	this.controlPanel.style.display = "flex";
	this.controlPanel.style.gap = "10px";
	this.controlPanel.style.marginBottom = "10px";
	this.controlPanel.style.flexWrap = "wrap";
	this.dom.appendChild(this.controlPanel);
	
	// Botones
	this.btnStart = this._createButton("▶ START", function() { self.startEvolution(); });
	this.btnPause = this._createButton("⏸ PAUSE", function() { self.pauseEvolution(); });
	this.btnStop = this._createButton("⏹ STOP", function() { self.stopEvolution(); });
	this.btnReset = this._createButton("↻ RESET", function() { self.resetEvolution(); });
	
	this.controlPanel.appendChild(this.btnStart);
	this.controlPanel.appendChild(this.btnPause);
	this.controlPanel.appendChild(this.btnStop);
	this.controlPanel.appendChild(this.btnReset);
	
	// Controles de parámetros
	var paramDiv = document.createElement("div");
	paramDiv.style.display = "flex";
	paramDiv.style.gap = "20px";
	paramDiv.style.marginBottom = "10px";
	paramDiv.style.fontSize = "12px";
	
	// Velocidad (generación por segundo)
	this.speedLabel = document.createElement("label");
	this.speedLabel.textContent = "Speed: ";
	this.speedSlider = this._createSlider(50, 10, 500, 50, function(val) {
		self.engine.generationDuration = 510 - val; // Invertido: más velocidad = menos ms
		self.speedValue.textContent = (val/10).toFixed(1) + " gen/s";
	});
	this.speedValue = document.createElement("span");
	this.speedValue.textContent = "5.0 gen/s";
	this.speedLabel.appendChild(this.speedSlider);
	paramDiv.appendChild(this.speedLabel);
	
	// Mutation rate
	this.mutationLabel = document.createElement("label");
	this.mutationLabel.textContent = "Mutation: ";
	this.mutationSlider = this._createSlider(0.05, 0.01, 0.3, 0.01, function(val) {
		self.engine.population.mutationRate = val;
		self.mutationValue.textContent = (val*100).toFixed(1) + "%";
	});
	this.mutationValue = document.createElement("span");
	this.mutationValue.textContent = "5.0%";
	this.mutationLabel.appendChild(this.mutationSlider);
	paramDiv.appendChild(this.mutationLabel);
	
	// Population size (solo lectura para ahora)
	this.popSizeLabel = document.createElement("label");
	this.popSizeLabel.textContent = "Population: ";
	this.popSizeValue = document.createElement("span");
	this.popSizeValue.textContent = this.engine.population.size;
	this.popSizeLabel.appendChild(this.popSizeValue);
	paramDiv.appendChild(this.popSizeLabel);
	
	this.dom.appendChild(paramDiv);
	
	// Panel de estadísticas
	this.statsPanel = document.createElement("div");
	this.statsPanel.className = "evolution-stats";
	this.statsPanel.style.display = "grid";
	this.statsPanel.style.gridTemplateColumns = "repeat(5, 1fr)";
	this.statsPanel.style.gap = "10px";
	this.statsPanel.style.fontSize = "12px";
	this.statsPanel.style.textAlign = "center";
	
	this.statGen = this._createStatBox("Generation", "0");
	this.statMax = this._createStatBox("Max Fitness", "0");
	this.statMin = this._createStatBox("Min Fitness", "0");
	this.statAvg = this._createStatBox("Avg Fitness", "0");
	this.statImprovement = this._createStatBox("Improvement", "0%");
	
	this.statsPanel.appendChild(this.statGen);
	this.statsPanel.appendChild(this.statMax);
	this.statsPanel.appendChild(this.statMin);
	this.statsPanel.appendChild(this.statAvg);
	this.statsPanel.appendChild(this.statImprovement);
	
	this.dom.appendChild(this.statsPanel);
	
	// Variables de tracking
	this.history = [];
	this.maxFitnessHistory = [];
	this.minFitnessHistory = [];
	this.avgFitnessHistory = [];
	
	// Suscripción a eventos
	subscribe("evolution/generationComplete", function(stats) {
		self.updateStats(stats);
		self.redrawChart();
	});
	
	subscribe("evolution/stopped", function(fullHistory) {
		self.history = fullHistory;
		self.redrawChart();
	});
}

EvolutionUI.prototype._createButton = function(text, onClick) {
	var btn = document.createElement("button");
	btn.textContent = text;
	btn.style.padding = "6px 12px";
	btn.style.background = "#4089DD";
	btn.style.color = "#fff";
	btn.style.border = "none";
	btn.style.borderRadius = "4px";
	btn.style.cursor = "pointer";
	btn.style.fontSize = "12px";
	btn.style.fontWeight = "bold";
	btn.onclick = onClick;
	btn.onmouseover = function() { this.style.background = "#2563cc"; };
	btn.onmouseout = function() { this.style.background = "#4089DD"; };
	return btn;
};

EvolutionUI.prototype._createSlider = function(initialValue, min, max, step, onChange) {
	var container = document.createElement("span");
	var slider = document.createElement("input");
	slider.type = "range";
	slider.min = min;
	slider.max = max;
	slider.step = step;
	slider.value = initialValue;
	slider.style.width = "80px";
	slider.style.marginLeft = "5px";
	slider.style.cursor = "pointer";
	slider.onchange = function() { onChange(parseFloat(this.value)); };
	slider.oninput = function() { onChange(parseFloat(this.value)); };
	container.appendChild(slider);
	return container;
};

EvolutionUI.prototype._createStatBox = function(label, initialValue) {
	var box = document.createElement("div");
	box.style.padding = "8px";
	box.style.background = "rgba(64, 137, 221, 0.2)";
	box.style.borderRadius = "4px";
	
	var labelEl = document.createElement("div");
	labelEl.textContent = label;
	labelEl.style.fontSize = "10px";
	labelEl.style.color = "#aaa";
	labelEl.style.marginBottom = "4px";
	
	var valueEl = document.createElement("div");
	valueEl.textContent = initialValue;
	valueEl.style.fontSize = "14px";
	valueEl.style.fontWeight = "bold";
	valueEl.style.color = "#4089DD";
	
	box.appendChild(labelEl);
	box.appendChild(valueEl);
	box.dataset.valueElement = true;
	box.valueElement = valueEl;
	
	return box;
};

EvolutionUI.prototype.updateStats = function(stats) {
	this.history.push(stats);
	this.maxFitnessHistory.push(stats.max);
	this.minFitnessHistory.push(stats.min);
	this.avgFitnessHistory.push(stats.avg);
	
	// Actualiza display
	this.statGen.valueElement.textContent = stats.generation;
	this.statMax.valueElement.textContent = stats.max.toFixed(1);
	this.statMin.valueElement.textContent = stats.min.toFixed(1);
	this.statAvg.valueElement.textContent = stats.avg.toFixed(1);
	
	// Calcula mejora desde generación anterior
	if(this.history.length > 1) {
		var prevAvg = this.history[this.history.length - 2].avg;
		var improvement = ((stats.avg - prevAvg) / Math.max(prevAvg, 1)) * 100;
		this.statImprovement.valueElement.textContent = improvement.toFixed(1) + "%";
		this.statImprovement.valueElement.style.color = improvement > 0 ? "#86C448" : "#FF5E5E";
	}
};

EvolutionUI.prototype.redrawChart = function() {
	var ctx = this.canvas.getContext("2d");
	var w = this.canvas.width;
	var h = this.canvas.height;
	
	// Limpia canvas
	ctx.fillStyle = "#111";
	ctx.fillRect(0, 0, w, h);
	
	if(this.history.length < 2) {
		ctx.fillStyle = "#666";
		ctx.textAlign = "center";
		ctx.fillText("No data yet...", w/2, h/2);
		return;
	}
	
	// Obtiene datos normalizados
	var maxAll = Math.max(...this.maxFitnessHistory);
	var minAll = Math.min(...this.minFitnessHistory);
	var range = Math.max(maxAll - minAll, 1);
	var padding = 40;
	var graphW = w - 2*padding;
	var graphH = h - 2*padding;
	
	// Dibuja grid
	ctx.strokeStyle = "#333";
	ctx.lineWidth = 1;
	for(var i = 0; i <= 5; i++) {
		var y = padding + (i * graphH / 5);
		ctx.beginPath();
		ctx.moveTo(padding, y);
		ctx.lineTo(w - padding, y);
		ctx.stroke();
	}
	
	// Función para normalizar valor al rango de gráfico
	var normalizeY = function(val) {
		return padding + graphH - ((val - minAll) / range) * graphH;
	};
	
	// Dibuja líneas
	var xStep = graphW / Math.max(this.history.length - 1, 1);
	
	// Max fitness (azul)
	ctx.strokeStyle = "#4089DD";
	ctx.lineWidth = 2;
	ctx.beginPath();
	for(var i = 0; i < this.maxFitnessHistory.length; i++) {
		var x = padding + i * xStep;
		var y = normalizeY(this.maxFitnessHistory[i]);
		if(i === 0) ctx.moveTo(x, y);
		else ctx.lineTo(x, y);
	}
	ctx.stroke();
	
	// Avg fitness (verde)
	ctx.strokeStyle = "#86C448";
	ctx.lineWidth = 2;
	ctx.beginPath();
	for(var i = 0; i < this.avgFitnessHistory.length; i++) {
		var x = padding + i * xStep;
		var y = normalizeY(this.avgFitnessHistory[i]);
		if(i === 0) ctx.moveTo(x, y);
		else ctx.lineTo(x, y);
	}
	ctx.stroke();
	
	// Min fitness (rojo)
	ctx.strokeStyle = "#FF5E5E";
	ctx.lineWidth = 2;
	ctx.beginPath();
	for(var i = 0; i < this.minFitnessHistory.length; i++) {
		var x = padding + i * xStep;
		var y = normalizeY(this.minFitnessHistory[i]);
		if(i === 0) ctx.moveTo(x, y);
		else ctx.lineTo(x, y);
	}
	ctx.stroke();
	
	// Etiquetas de ejes
	ctx.fillStyle = "#888";
	ctx.font = "11px monospace";
	ctx.textAlign = "right";
	ctx.fillText(maxAll.toFixed(0), padding - 5, padding + 5);
	ctx.fillText(minAll.toFixed(0), padding - 5, padding + graphH + 5);
	
	ctx.textAlign = "center";
	ctx.fillText(this.history.length, w - padding, h - 5);
	
	// Leyenda
	ctx.font = "11px monospace";
	ctx.textAlign = "left";
	ctx.fillStyle = "#4089DD";
	ctx.fillRect(w - 150, 5, 10, 10);
	ctx.fillStyle = "#fff";
	ctx.fillText("Max", w - 135, 14);
	
	ctx.fillStyle = "#86C448";
	ctx.fillRect(w - 100, 5, 10, 10);
	ctx.fillStyle = "#fff";
	ctx.fillText("Avg", w - 85, 14);
	
	ctx.fillStyle = "#FF5E5E";
	ctx.fillRect(w - 50, 5, 10, 10);
	ctx.fillStyle = "#fff";
	ctx.fillText("Min", w - 35, 14);
};

EvolutionUI.prototype.startEvolution = function() {
	if(!this.engine.isRunning) {
		this.engine.start();
		this.btnStart.disabled = true;
		this.btnStart.style.opacity = "0.5";
	}
};

EvolutionUI.prototype.pauseEvolution = function() {
	if(this.engine.isRunning) {
		this.engine.pause();
		this.btnStart.disabled = false;
		this.btnStart.style.opacity = "1";
	}
};

EvolutionUI.prototype.stopEvolution = function() {
	this.engine.stop();
	this.btnStart.disabled = false;
	this.btnStart.style.opacity = "1";
};

EvolutionUI.prototype.resetEvolution = function() {
	this.stopEvolution();
	this.engine = new EvolutionEngine({
		size: 50,
		dnaLength: 10,
		tournamentSize: 5,
		generationDuration: 100
	});
	this.history = [];
	this.maxFitnessHistory = [];
	this.minFitnessHistory = [];
	this.avgFitnessHistory = [];
	this.redrawChart();
	this.statGen.valueElement.textContent = "0";
	this.statMax.valueElement.textContent = "0";
	this.statMin.valueElement.textContent = "0";
	this.statAvg.valueElement.textContent = "0";
	this.statImprovement.valueElement.textContent = "0%";
};

// Inicia renderizado en tiempo real
EvolutionUI.prototype.startRendering = function() {
	var self = this;
	setInterval(function() {
		if(self.engine.isRunning) {
			self.redrawChart();
		}
	}, 100);
};
