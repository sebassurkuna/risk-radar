import { Component, Input, Output, EventEmitter, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SimulationParameters, SimulationResults, IndicatorValue, WaterfallItem } from '../../models/types';

@Component({
  selector: 'app-simulation-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './simulation-panel.component.html',
  styleUrl: './simulation-panel.component.css'
})
export class SimulationPanelComponent {
  @Input() originalIndicators: IndicatorValue[] = [];
  @Input() originalScore: number = 0;
  @Output() simulate = new EventEmitter<SimulationParameters>();
  @Output() saveScenario = new EventEmitter<{ name: string; parameters: SimulationParameters }>();
  @Output() resetSimulation = new EventEmitter<void>();
  @Output() closeSimulator = new EventEmitter<void>();

  // Parámetros de simulación
  ventasDelta = signal(0);
  reputacionDelta = signal(0);
  dsoMejora = signal(0);
  cumplimientoPagosDelta = signal(0);

  // Resultados de simulación
  simulationResults = signal<SimulationResults | null>(null);
  
  // Estado del simulador
  isSimulating = signal(false);
  showWaterfall = signal(false);

  // Math disponible en template
  Math = Math;

  // Computed para parámetros actuales
  currentParameters = computed((): SimulationParameters => ({
    ventasDelta: this.ventasDelta(),
    reputacionDelta: this.reputacionDelta(),
    dsoMejora: this.dsoMejora(),
    cumplimientoPagosDelta: this.cumplimientoPagosDelta()
  }));

  // Computed para verificar si hay cambios
  hasChanges = computed(() => {
    return this.ventasDelta() !== 0 || 
           this.reputacionDelta() !== 0 || 
           this.dsoMejora() !== 0 || 
           this.cumplimientoPagosDelta() !== 0;
  });

  onSliderChange() {
    if (this.hasChanges()) {
      this.runSimulation();
    } else {
      this.simulationResults.set(null);
    }
  }

  runSimulation() {
    this.isSimulating.set(true);
    const parameters = this.currentParameters();
    
    // Simular delay de cálculo
    setTimeout(() => {
      this.simulate.emit(parameters);
      this.isSimulating.set(false);
    }, 300);
  }

  updateResults(results: SimulationResults) {
    this.simulationResults.set(results);
  }

  resetSliders() {
    this.ventasDelta.set(0);
    this.reputacionDelta.set(0);
    this.dsoMejora.set(0);
    this.cumplimientoPagosDelta.set(0);
    this.simulationResults.set(null);
    this.resetSimulation.emit();
  }

  saveCurrentScenario() {
    const name = prompt('Nombre del escenario:');
    if (name && this.hasChanges()) {
      this.saveScenario.emit({
        name,
        parameters: this.currentParameters()
      });
    }
  }

  toggleWaterfall() {
    this.showWaterfall.set(!this.showWaterfall());
  }

  getChangeIcon(delta: number): string {
    if (delta > 0) return '↑';
    if (delta < 0) return '↓';
    return '→';
  }

  getChangeColor(delta: number): string {
    if (delta > 0) return 'text-green-400';
    if (delta < 0) return 'text-red-400';
    return 'text-gray-400';
  }

  getWaterfallBarWidth(item: WaterfallItem, maxContribution: number): number {
    return Math.abs(item.contribucion) / maxContribution * 100;
  }

  getWaterfallBarColor(item: WaterfallItem): string {
    switch (item.tipo) {
      case 'POSITIVO': return 'bg-green-500';
      case 'NEGATIVO': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  }
}
