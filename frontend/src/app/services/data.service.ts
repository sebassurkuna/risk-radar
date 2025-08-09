import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { 
  Company, 
  CompanyIndicators, 
  SectorStats, 
  Score, 
  IndicatorValue, 
  ScoreBreakdownItem,
  IndicatorKey,
  CompanyComparison,
  IndicatorConfig
} from '../models/types';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private readonly companies: Company[] = [
    { id: 'comp1', nombre: 'Tech Solutions Inc.', sectorId: 'tech', sector: 'Technology' },
    { id: 'comp2', nombre: 'Global Retail Group', sectorId: 'retail', sector: 'Retail' },
    { id: 'comp3', nombre: 'Financial Services Co.', sectorId: 'finance', sector: 'Finance' },
    { id: 'comp4', nombre: 'Health Innovations Ltd.', sectorId: 'healthcare', sector: 'Healthcare' },
    { id: 'comp5', nombre: 'Sustainable Energy Corp.', sectorId: 'energy', sector: 'Energy' },
  ];

  private readonly indicatorConfigs: IndicatorConfig[] = [
    {
      key: 'cumplimientoPagos',
      nombre: 'Cumplimiento de Pagos',
      descripcion: 'Historial de pagos puntuales',
      unidad: '%',
      formatoDisplay: '0.0%',
      esMejorMayor: true,
      rangoIdeal: { min: 85, max: 100 },
      simulable: true
    },
    {
      key: 'liquidezCorriente',
      nombre: 'Liquidez Corriente',
      descripcion: 'Capacidad de pago a corto plazo',
      unidad: 'ratio',
      formatoDisplay: '0.00',
      esMejorMayor: true,
      rangoIdeal: { min: 1.2, max: 2.5 },
      simulable: true
    },
    {
      key: 'rentabilidadROE',
      nombre: 'ROE',
      descripcion: 'Retorno sobre patrimonio',
      unidad: '%',
      formatoDisplay: '0.0%',
      esMejorMayor: true,
      rangoIdeal: { min: 12, max: 25 },
      simulable: false
    },
    {
      key: 'apalancamiento',
      nombre: 'Apalancamiento',
      descripcion: 'Deuda total / Patrimonio',
      unidad: 'ratio',
      formatoDisplay: '0.00',
      esMejorMayor: false,
      rangoIdeal: { min: 0.3, max: 0.7 },
      simulable: true
    },
    {
      key: 'margenNeto',
      nombre: 'Margen Neto',
      descripcion: 'Beneficio neto / Ingresos',
      unidad: '%',
      formatoDisplay: '0.0%',
      esMejorMayor: true,
      rangoIdeal: { min: 5, max: 20 },
      simulable: true
    },
    {
      key: 'rentabilidadROA',
      nombre: 'ROA',
      descripcion: 'Retorno sobre activos',
      unidad: '%',
      formatoDisplay: '0.0%',
      esMejorMayor: true,
      rangoIdeal: { min: 5, max: 15 },
      simulable: false
    },
    {
      key: 'coberturaIntereses',
      nombre: 'Cobertura de Intereses',
      descripcion: 'EBIT / Gastos financieros',
      unidad: 'ratio',
      formatoDisplay: '0.0',
      esMejorMayor: true,
      rangoIdeal: { min: 2.5, max: 10 },
      simulable: false
    },
    {
      key: 'crecimientoIngresos',
      nombre: 'Crecimiento de Ingresos',
      descripcion: 'Variación anual de ingresos',
      unidad: '%',
      formatoDisplay: '0.0%',
      esMejorMayor: true,
      rangoIdeal: { min: 3, max: 15 },
      simulable: false
    }
  ];

  // Pesos para el cálculo del score
  private readonly scoreWeights: Record<IndicatorKey, number> = {
    cumplimientoPagos: 0.25,
    liquidezCorriente: 0.15,
    apalancamiento: 0.15,
    coberturaIntereses: 0.10,
    margenNeto: 0.10,
    rentabilidadROE: 0.10,
    rentabilidadROA: 0.10,
    crecimientoIngresos: 0.05
  };

  getCompanies(): Observable<Company[]> {
    return of(this.companies).pipe(delay(300));
  }

  getIndicatorConfigs(): IndicatorConfig[] {
    return this.indicatorConfigs;
  }

  getCompanyIndicators(companyId: string, periodo: string = '2024Q4'): Observable<CompanyIndicators> {
    // Mock data - valores diferentes por empresa para mostrar diferentes scores
    const baseValues: Record<string, Partial<Record<IndicatorKey, number>>> = {
      comp1: { // Tech Solutions Inc. - EXCELENTE (Score ~95)
        cumplimientoPagos: 98, // 98%
        liquidezCorriente: 2.5,
        rentabilidadROE: 22, // 22%
        apalancamiento: 0.25,
        margenNeto: 18, // 18%
        rentabilidadROA: 15, // 15%
        coberturaIntereses: 12.5,
        crecimientoIngresos: 28 // 28%
      },
      comp2: { // Global Retail Group - BUENO (Score ~75)
        cumplimientoPagos: 85, // 85%
        liquidezCorriente: 1.8,
        rentabilidadROE: 15, // 15%
        apalancamiento: 0.55,
        margenNeto: 8, // 8%
        rentabilidadROA: 6, // 6%
        coberturaIntereses: 4.2,
        crecimientoIngresos: 12 // 12%
      },
      comp3: { // Financial Services Co. - REGULAR (Score ~50)
        cumplimientoPagos: 75, // 75%
        liquidezCorriente: 1.2,
        rentabilidadROE: 8, // 8%
        apalancamiento: 0.75,
        margenNeto: 4, // 4%
        rentabilidadROA: 3, // 3%
        coberturaIntereses: 2.1,
        crecimientoIngresos: 3 // 3%
      },
      comp4: { // Health Innovations Ltd. - MALO (Score ~30)
        cumplimientoPagos: 65, // 65%
        liquidezCorriente: 0.9,
        rentabilidadROE: 2, // 2%
        apalancamiento: 0.95,
        margenNeto: 1, // 1%
        rentabilidadROA: 0.5, // 0.5%
        coberturaIntereses: 1.2,
        crecimientoIngresos: -5 // -5%
      },
      comp5: { // Sustainable Energy Corp. - MUY MALO (Score ~15)
        cumplimientoPagos: 45, // 45%
        liquidezCorriente: 0.6,
        rentabilidadROE: -5, // -5%
        apalancamiento: 1.2,
        margenNeto: -3, // -3%
        rentabilidadROA: -2, // -2%
        coberturaIntereses: 0.8,
        crecimientoIngresos: -15 // -15%
      }
    };

    const companyValues = baseValues[companyId] || baseValues['comp1'];
    
    const indicadores: IndicatorValue[] = this.indicatorConfigs.map(config => ({
      key: config.key,
      valor: companyValues[config.key] || 0.5,
      unidad: config.unidad
    }));

    return of({
      companyId,
      periodo,
      indicadores
    }).pipe(delay(400));
  }

  getSectorStats(sectorId: string, periodo: string = '2024Q4'): Observable<SectorStats> {
    // Promedios sectoriales mock
    const sectorAverages: Record<string, Partial<Record<IndicatorKey, number>>> = {
      tech: {
        cumplimientoPagos: 0.89,
        liquidezCorriente: 1.9,
        rentabilidadROE: 0.16,
        apalancamiento: 0.48,
        margenNeto: 0.11,
        rentabilidadROA: 0.08,
        coberturaIntereses: 7.2,
        crecimientoIngresos: 0.18
      },
      retail: {
        cumplimientoPagos: 0.85,
        liquidezCorriente: 1.3,
        rentabilidadROE: 0.13,
        apalancamiento: 0.58,
        margenNeto: 0.05,
        rentabilidadROA: 0.06,
        coberturaIntereses: 3.8,
        crecimientoIngresos: 0.06
      }
    };

    const averages = sectorAverages[sectorId] || sectorAverages['tech'];
    const promedio: Record<IndicatorKey, number> = {} as Record<IndicatorKey, number>;
    
    this.indicatorConfigs.forEach(config => {
      promedio[config.key] = averages[config.key] || 0.5;
    });

    return of({
      sectorId,
      periodo,
      promedio
    }).pipe(delay(200));
  }

  calculateScore(indicadores: IndicatorValue[]): Score {
    let totalScore = 0;
    const breakdown: ScoreBreakdownItem[] = [];

    for (const indicador of indicadores) {
      const config = this.indicatorConfigs.find(c => c.key === indicador.key);
      const peso = this.scoreWeights[indicador.key] || 0;
      
      if (!config || peso === 0) continue;

      // Normalizar valor a 0-1
      let normalizedValue = this.normalizeIndicatorValue(indicador.valor, config);
      
      const contribucion = peso * normalizedValue; // Sin multiplicar por 100 aquí
      totalScore += contribucion;

      breakdown.push({
        key: indicador.key,
        peso,
        contribucion: contribucion * 100, // Solo para mostrar en breakdown
        nombre: config.nombre
      });
    }

    return {
      total: Math.round(totalScore * 100 * 100) / 100, // Convertir a 0-100 y redondear
      breakdown
    };
  }

  private normalizeIndicatorValue(valor: number, config: IndicatorConfig): number {
    const { rangoIdeal, esMejorMayor } = config;
    
    if (esMejorMayor) {
      // Para indicadores donde mayor es mejor
      if (valor >= rangoIdeal.max) return 1.0;
      if (valor <= rangoIdeal.min * 0.5) return 0.0;
      if (valor >= rangoIdeal.min) return 0.7 + (valor - rangoIdeal.min) / (rangoIdeal.max - rangoIdeal.min) * 0.3;
      return (valor / (rangoIdeal.min * 0.5)) * 0.4;
    } else {
      // Para indicadores donde menor es mejor (ej: apalancamiento)
      if (valor <= rangoIdeal.min) return 1.0;
      if (valor >= rangoIdeal.max * 2) return 0.0;
      if (valor <= rangoIdeal.max) return 0.7 + (rangoIdeal.max - valor) / (rangoIdeal.max - rangoIdeal.min) * 0.3;
      return Math.max(0, 1.0 - (valor - rangoIdeal.max) / rangoIdeal.max);
    }
  }

  getCompanyComparison(companyId: string, periodo: string = '2024Q4'): Observable<CompanyComparison> {
    // Combinar datos de empresa y sector
    return new Observable(observer => {
      Promise.all([
        this.getCompanyIndicators(companyId, periodo).toPromise(),
        // Obtener sector de la empresa
        this.companies.find(c => c.id === companyId)?.sectorId
      ]).then(([company, sectorId]) => {
        if (!company || !sectorId) {
          observer.error('Datos no encontrados');
          return;
        }

        this.getSectorStats(sectorId, periodo).subscribe(sector => {
          const differences: Record<IndicatorKey, { absolute: number; relative: number }> = {} as any;
          
          company.indicadores.forEach(ind => {
            const sectorValue = sector.promedio[ind.key];
            const absolute = ind.valor - sectorValue;
            const relative = sectorValue !== 0 ? (absolute / sectorValue) * 100 : 0;
            
            differences[ind.key] = { absolute, relative };
          });

          observer.next({
            company,
            sector,
            differences
          });
          observer.complete();
        });
      });
    });
  }
}
