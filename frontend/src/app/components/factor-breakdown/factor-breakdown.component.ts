import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Score, Evidence, IndicatorConfig } from '../../models/types';

@Component({
  selector: 'app-factor-breakdown',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-gray-800 p-6 rounded-lg border border-gray-700">
      <div class="flex justify-between items-center mb-6">
        <h3 class="text-xl font-semibold text-white">¿Por qué {{ score?.total?.toFixed(0) || '0' }}?</h3>
        <button 
          (click)="showEvidence.emit()"
          class="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors">
          Ver evidencia →
        </button>
      </div>

      <!-- Desglose visual con donut chart simulado -->
      <div class="mb-6">
        <div class="flex justify-center mb-4">
          <div class="relative w-48 h-48">
            <!-- SVG Donut Chart -->
            <svg class="w-48 h-48 transform -rotate-90" viewBox="0 0 160 160">
              <!-- Fondo del donut -->
              <circle
                cx="80"
                cy="80"
                r="60"
                stroke="rgb(55, 65, 81)"
                stroke-width="20"
                fill="none"
              ></circle>
              
              <!-- Segmentos del donut -->
              @for (item of sortedBreakdown(); track item.key; let i = $index) {
                <circle
                  cx="80"
                  cy="80"
                  r="60"
                  [attr.stroke]="getFactorColor(i)"
                  stroke-width="20"
                  fill="none"
                  [attr.stroke-dasharray]="getStrokeDashArray(item.contribucion)"
                  [attr.stroke-dashoffset]="getStrokeDashOffset(i)"
                  class="transition-all duration-500 hover:stroke-width-[24] cursor-pointer"
                  (click)="toggleFactorDetail(item.key)"
                ></circle>
              }
            </svg>
            
            <!-- Centro del donut con score total -->
            <div class="absolute inset-0 flex flex-col items-center justify-center">
              <div class="text-3xl font-bold text-white">{{ score?.total?.toFixed(0) || '0' }}</div>
              <div class="text-sm text-gray-400">Score Total</div>
            </div>
          </div>
        </div>

        <!-- Leyenda -->
        <div class="grid grid-cols-2 gap-3">
          @for (item of sortedBreakdown(); track item.key; let i = $index) {
            <div class="flex items-center space-x-2">
              <div 
                [style.background-color]="getFactorColor(i)"
                class="w-3 h-3 rounded-full">
              </div>
              <span class="text-sm text-gray-300">{{ item.nombre }}</span>
              <span class="text-sm font-medium text-white">{{ item.contribucion.toFixed(1) }}%</span>
            </div>
          }
        </div>
      </div>

      <!-- Barras detalladas -->
      <div class="space-y-3">
        @for (item of sortedBreakdown(); track item.key) {
          <div 
            class="cursor-pointer transition-all duration-200 hover:bg-gray-700 p-3 rounded-lg"
            (click)="toggleFactorDetail(item.key)">
            <div class="flex justify-between items-center mb-2">
              <div class="flex items-center space-x-2">
                <span class="text-white font-medium">{{ item.nombre }}</span>
                @if (expandedFactor() === item.key) {
                  <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                } @else {
                  <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                  </svg>
                }
              </div>
              <div class="flex items-center space-x-2">
                <span class="text-sm text-gray-400">Peso: {{ (item.peso * 100).toFixed(0) }}%</span>
                <span class="text-sm font-bold text-white">{{ item.contribucion.toFixed(1) }}</span>
              </div>
            </div>
            
            <!-- Barra de progreso -->
            <div class="w-full bg-gray-700 rounded-full h-2">
              <div 
                class="bg-blue-500 h-2 rounded-full transition-all duration-500"
                [style.width.%]="(item.contribucion / maxContribution()) * 100">
              </div>
            </div>

            <!-- Detalles expandidos -->
            @if (expandedFactor() === item.key) {
              <div class="mt-3 p-3 bg-gray-750 rounded border border-gray-600">
                <div class="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span class="text-gray-400">Fórmula:</span>
                    <p class="text-white mt-1">{{ getFactorFormula(item.key) }}</p>
                  </div>
                  <div>
                    <span class="text-gray-400">Fuente:</span>
                    <p class="text-white mt-1">{{ getFactorSource(item.key) }}</p>
                  </div>
                  <div>
                    <span class="text-gray-400">Última actualización:</span>
                    <p class="text-white mt-1">{{ getFactorDate(item.key) }}</p>
                  </div>
                  <div>
                    <span class="text-gray-400">Confianza:</span>
                    <p class="text-white mt-1">{{ getFactorConfidence(item.key) }}%</p>
                  </div>
                </div>
              </div>
            }
          </div>
        }
      </div>

      <!-- Botón para ver cálculo completo -->
      <div class="mt-6 pt-4 border-t border-gray-700">
        <button 
          (click)="showFullCalculation.emit()"
          class="w-full bg-gray-700 hover:bg-gray-600 text-white px-4 py-3 rounded-lg transition-colors text-sm font-medium">
          Ver cálculo completo / Exportar JSON
        </button>
      </div>
    </div>
  `,
  styleUrl: './factor-breakdown.component.css'
})
export class FactorBreakdownComponent {
  @Input() score: Score | null = null;
  @Input() indicatorConfigs: IndicatorConfig[] = [];
  @Output() showEvidence = new EventEmitter<void>();
  @Output() showFullCalculation = new EventEmitter<void>();

  expandedFactor = signal<string | null>(null);

  // Colores para los factores (paleta consistente)
  private readonly factorColors = [
    '#3B82F6', // azul
    '#10B981', // verde esmeralda
    '#F59E0B', // ámbar
    '#EF4444', // rojo
    '#8B5CF6', // violeta
    '#F97316', // naranja
    '#06B6D4', // cian
    '#84CC16'  // lima
  ];

  sortedBreakdown() {
    if (!this.score?.breakdown) return [];
    return [...this.score.breakdown].sort((a, b) => b.contribucion - a.contribucion);
  }

  maxContribution() {
    const breakdown = this.sortedBreakdown();
    return breakdown.length > 0 ? Math.max(...breakdown.map(item => item.contribucion)) : 100;
  }

  getFactorColor(index: number): string {
    return this.factorColors[index % this.factorColors.length];
  }

  toggleFactorDetail(factorKey: string) {
    this.expandedFactor.set(
      this.expandedFactor() === factorKey ? null : factorKey
    );
  }

  // Funciones para obtener detalles de cada factor
  getFactorFormula(factorKey: string): string {
    const formulas: Record<string, string> = {
      cumplimientoPagos: 'Pagos puntuales / Total pagos * 100',
      liquidezCorriente: 'Activo Corriente / Pasivo Corriente',
      apalancamiento: 'Deuda Total / Patrimonio',
      margenNeto: 'Beneficio Neto / Ingresos * 100',
      rentabilidadROE: 'Beneficio Neto / Patrimonio * 100',
      rentabilidadROA: 'Beneficio Neto / Activos Totales * 100',
      coberturaIntereses: 'EBIT / Gastos Financieros',
      crecimientoIngresos: '(Ingresos Actuales - Ingresos Anteriores) / Ingresos Anteriores * 100'
    };
    return formulas[factorKey] || 'Fórmula no disponible';
  }

  getFactorSource(factorKey: string): string {
    const sources: Record<string, string> = {
      cumplimientoPagos: 'Historial de transacciones',
      liquidezCorriente: 'Estados financieros ERP',
      apalancamiento: 'Balance general',
      margenNeto: 'Estado de resultados',
      rentabilidadROE: 'Estados financieros',
      rentabilidadROA: 'Estados financieros',
      coberturaIntereses: 'Estado de resultados',
      crecimientoIngresos: 'Análisis temporal de ventas'
    };
    return sources[factorKey] || 'Fuente no especificada';
  }

  getFactorDate(factorKey: string): string {
    // En una implementación real, esto vendría de los datos
    return '2025-07-15';
  }

  getFactorConfidence(factorKey: string): number {
    // En una implementación real, esto vendría de los datos
    const confidence: Record<string, number> = {
      cumplimientoPagos: 95,
      liquidezCorriente: 90,
      apalancamiento: 90,
      margenNeto: 85,
      rentabilidadROE: 85,
      rentabilidadROA: 85,
      coberturaIntereses: 80,
      crecimientoIngresos: 75
    };
    return confidence[factorKey] || 80;
  }

  // Funciones para el donut chart
  getStrokeDashArray(contribution: number): string {
    const circumference = 2 * Math.PI * 60; // radio = 60
    const percentage = contribution / 100;
    return `${circumference * percentage} ${circumference}`;
  }

  getStrokeDashOffset(index: number): number {
    const circumference = 2 * Math.PI * 60;
    let offset = 0;
    
    const breakdown = this.sortedBreakdown();
    for (let i = 0; i < index; i++) {
      offset += (breakdown[i].contribucion / 100) * circumference;
    }
    
    return -offset;
  }
}
