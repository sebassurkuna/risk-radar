import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IndicatorValue, IndicatorConfig } from '../../models/types';

@Component({
  selector: 'app-indicator-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './indicator-card.component.html',
  styleUrl: './indicator-card.component.css'
})
export class IndicatorCardComponent {
  @Input() indicator!: IndicatorValue;
  @Input() config!: IndicatorConfig;
  @Input() sectorAverage: number = 0;
  @Input() isHighlighted = false;
  
  @Output() cardHover = new EventEmitter<string | null>();

  getStatusColor(): string {
    const value = this.indicator.valor;
    const { rangoIdeal, esMejorMayor } = this.config;
    
    if (esMejorMayor) {
      if (value >= rangoIdeal.min) return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      if (value >= rangoIdeal.min * 0.7) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
    } else {
      if (value <= rangoIdeal.max) return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      if (value <= rangoIdeal.max * 1.3) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
    }
  }

  getStatusLabel(): string {
    const value = this.indicator.valor;
    const { rangoIdeal, esMejorMayor } = this.config;
    
    if (esMejorMayor) {
      if (value >= rangoIdeal.min) return 'Bueno';
      if (value >= rangoIdeal.min * 0.7) return 'Moderado';
      return 'Riesgo';
    } else {
      if (value <= rangoIdeal.max) return 'Bueno';
      if (value <= rangoIdeal.max * 1.3) return 'Moderado';
      return 'Riesgo';
    }
  }

  getDifferenciaVsSector(): { valor: number; porcentaje: number; esMejor: boolean } {
    const diff = this.indicator.valor - this.sectorAverage;
    const porcentaje = this.sectorAverage !== 0 ? (diff / this.sectorAverage) * 100 : 0;
    const esMejor = this.config.esMejorMayor ? diff > 0 : diff < 0;
    
    return { valor: diff, porcentaje, esMejor };
  }

  formatValue(value: number): string {
    if (this.config.formatoDisplay === '0.0%') {
      return (value * 100).toFixed(1) + '%';
    }
    if (this.config.formatoDisplay === '0.00') {
      return value.toFixed(2);
    }
    if (this.config.formatoDisplay === '0.0') {
      return value.toFixed(1);
    }
    return value.toString();
  }

  getProgressPosition(): number {
    const { rangoIdeal } = this.config;
    const position = (this.indicator.valor - rangoIdeal.min) / (rangoIdeal.max - rangoIdeal.min) * 100;
    return Math.min(Math.max(position, 0), 100);
  }

  onMouseEnter(): void {
    this.cardHover.emit(this.indicator.key);
  }

  onMouseLeave(): void {
    this.cardHover.emit(null);
  }
}
