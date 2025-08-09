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
  IndicatorConfig,
  CompanyProfile,
  CreditInfo,
  CompanyKPIs,
  ScoreHistory,
  TimelineEvent,
  SectorComparison,
  PeerCompany,
  Evidence,
  SimulationParameters,
  SimulationResults,
  WaterfallItem,
  SimulationScenario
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

  // Nuevos métodos para las funcionalidades del dashboard

  getCompanyProfile(companyId: string): Observable<CompanyProfile> {
    return new Observable(observer => {
      Promise.all([
        this.getCompanyIndicators(companyId).toPromise(),
        this.getCreditInfo(companyId).toPromise(),
        this.getCompanyKPIs(companyId).toPromise(),
        this.getScoreHistory(companyId).toPromise(),
        this.getEvidences(companyId).toPromise(),
        this.getSectorComparison(companyId).toPromise()
      ]).then(([indicators, creditInfo, kpis, history, evidences, sectorComparison]) => {
        const company = this.companies.find(c => c.id === companyId)!;
        const score = this.calculateScore(indicators!.indicadores);
        
        observer.next({
          company,
          creditInfo: creditInfo!,
          kpis: kpis!,
          scoreHistory: history!,
          evidencias: evidences!,
          sectorComparison: sectorComparison!,
          indicadores: indicators!.indicadores,
          ultimoScore: score
        });
        observer.complete();
      });
    });
  }

  getCreditInfo(companyId: string): Observable<CreditInfo> {
    const scores = {
      comp1: 95, comp2: 75, comp3: 50, comp4: 30, comp5: 15
    };
    
    const score = scores[companyId as keyof typeof scores] || 50;
    const pd = this.calculatePD(score);
    
    return of({
      score,
      pdEstimada: pd,
      limiteRecomendado: this.calculateCreditLimit(score),
      ultimaActualizacion: new Date(),
      version: 'v1.3'
    }).pipe(delay(200));
  }

  getCompanyKPIs(companyId: string): Observable<CompanyKPIs> {
    const mockKPIs: Record<string, CompanyKPIs> = {
      comp1: {
        ventas12M: 120,
        margen: 18,
        liquidez: 2.5,
        dso: 25,
        reputacionDigital: 92,
        numeroReferencias: 15
      },
      comp2: {
        ventas12M: 850,
        margen: 8,
        liquidez: 1.8,
        dso: 45,
        reputacionDigital: 78,
        numeroReferencias: 12
      },
      comp3: {
        ventas12M: 320,
        margen: 4,
        liquidez: 1.2,
        dso: 65,
        reputacionDigital: 65,
        numeroReferencias: 8
      },
      comp4: {
        ventas12M: 95,
        margen: 1,
        liquidez: 0.9,
        dso: 85,
        reputacionDigital: 45,
        numeroReferencias: 3
      },
      comp5: {
        ventas12M: 45,
        margen: -3,
        liquidez: 0.6,
        dso: 120,
        reputacionDigital: 25,
        numeroReferencias: 1
      }
    };

    return of(mockKPIs[companyId] || mockKPIs['comp1']).pipe(delay(150));
  }

  getScoreHistory(companyId: string): Observable<ScoreHistory[]> {
    // Generar historial simulado para los últimos 12 meses
    const history: ScoreHistory[] = [];
    const baseScores: Record<string, number> = {
      comp1: 95, comp2: 75, comp3: 50, comp4: 30, comp5: 15
    };
    const baseScore = baseScores[companyId] || 50;

    for (let i = 11; i >= 0; i--) {
      const fecha = new Date();
      fecha.setMonth(fecha.getMonth() - i);
      
      // Variación aleatoria del score
      const variation = (Math.random() - 0.5) * 10;
      const score = Math.max(0, Math.min(100, baseScore + variation));
      
      const eventos: TimelineEvent[] = [];
      
      // Agregar eventos ocasionales
      if (Math.random() > 0.7) {
        eventos.push({
          fecha,
          tipo: 'FINANCIAL_UPDATE',
          descripcion: 'Actualización de estados financieros',
          impacto: variation / 2
        });
      }
      
      if (Math.random() > 0.9) {
        eventos.push({
          fecha,
          tipo: 'PAYMENT_ISSUE',
          descripcion: 'Retraso en pago reportado',
          impacto: -3
        });
      }

      history.push({
        fecha,
        score,
        eventos
      });
    }

    return of(history).pipe(delay(200));
  }

  getEvidences(companyId: string): Observable<Evidence[]> {
    const evidences: Evidence[] = [
      {
        id: '1',
        tipo: 'ERP',
        descripcion: 'Estados financieros Q4 2024',
        fuente: 'Sistema ERP SAP',
        fecha: new Date('2024-12-31'),
        confianza: 0.95,
        linkDocumento: '#'
      },
      {
        id: '2',
        tipo: 'REFERENCIAS',
        descripcion: 'Referencias comerciales verificadas',
        fuente: 'Proveedores principales',
        fecha: new Date('2024-11-15'),
        confianza: 0.88
      },
      {
        id: '3',
        tipo: 'REVIEWS',
        descripcion: 'Análisis de reputación digital',
        fuente: 'Redes sociales y reviews',
        fecha: new Date('2024-12-01'),
        confianza: 0.75
      }
    ];

    return of(evidences).pipe(delay(100));
  }

  getSectorComparison(companyId: string): Observable<SectorComparison> {
    const company = this.companies.find(c => c.id === companyId)!;
    const scores: Record<string, number> = {
      comp1: 95, comp2: 75, comp3: 50, comp4: 30, comp5: 15
    };
    const companyScore = scores[companyId] || 50;

    // Mock data para comparación sectorial
    const comparison: SectorComparison = {
      percentiles: {
        p10: 20,
        p25: 35,
        p50: 55,
        p75: 75,
        p90: 90
      },
      posicionEmpresa: this.calculatePercentile(companyScore),
      ranking: this.calculateRanking(companyScore, company.sectorId),
      totalEmpresas: 125,
      topPeers: this.generatePeers('top', company.sectorId),
      bottomPeers: this.generatePeers('bottom', company.sectorId)
    };

    return of(comparison).pipe(delay(250));
  }

  simulateScore(originalIndicators: IndicatorValue[], parameters: SimulationParameters): Observable<SimulationResults> {
    // Simular cambios en indicadores
    const newIndicators = originalIndicators.map(ind => {
      let newValue = ind.valor;
      
      switch (ind.key) {
        case 'crecimientoIngresos':
          newValue = ind.valor + parameters.ventasDelta;
          break;
        case 'cumplimientoPagos':
          newValue = Math.max(0, Math.min(100, ind.valor + parameters.cumplimientoPagosDelta));
          break;
        case 'liquidezCorriente':
          // DSO afecta liquidez
          const dsoImpact = parameters.dsoMejora * 0.01;
          newValue = ind.valor + dsoImpact;
          break;
      }
      
      return { ...ind, valor: newValue };
    });

    const originalScore = this.calculateScore(originalIndicators);
    const newScore = this.calculateScore(newIndicators);
    
    const results: SimulationResults = {
      nuevoScore: newScore.total,
      deltaScore: newScore.total - originalScore.total,
      nuevaPD: this.calculatePD(newScore.total),
      nuevoLimite: this.calculateCreditLimit(newScore.total),
      factoresAfectados: newScore.breakdown,
      waterfall: this.generateWaterfall(originalScore, newScore)
    };

    return of(results).pipe(delay(300));
  }

  // Métodos auxiliares

  private calculatePD(score: number): number {
    // Fórmula simplificada: PD disminuye exponencialmente con el score
    return Math.max(0.001, Math.min(0.5, Math.exp(-(score - 20) / 25)));
  }

  private calculateCreditLimit(score: number): number {
    // Límite base según score
    const baseLimit = score * 1000; // Base: score * 1000
    return Math.round(baseLimit / 1000) * 1000; // Redondear a miles
  }

  private calculatePercentile(score: number): number {
    // Simplificado: convertir score a percentil
    return Math.max(1, Math.min(99, score));
  }

  private calculateRanking(score: number, sectorId: string): number {
    // Ranking simulado basado en score
    const totalCompanies = 125;
    const percentile = this.calculatePercentile(score);
    return Math.max(1, Math.round(totalCompanies * (100 - percentile) / 100));
  }

  private generatePeers(type: 'top' | 'bottom', sectorId: string): PeerCompany[] {
    const peers: PeerCompany[] = [];
    const baseScores = type === 'top' ? [95, 92, 88, 85, 82] : [25, 22, 18, 15, 12];
    
    baseScores.forEach((score, index) => {
      peers.push({
        id: `peer_${type}_${index}`,
        nombre: `${type === 'top' ? 'Líder' : 'Empresa'} Sectorial ${index + 1}`,
        score,
        kpis: {
          ventas12M: 100 + (score * 2),
          margen: score / 10,
          liquidez: 0.5 + (score / 100)
        },
        cambioYoY: (Math.random() - 0.5) * 20
      });
    });

    return peers;
  }

  private generateWaterfall(originalScore: Score, newScore: Score): WaterfallItem[] {
    const waterfall: WaterfallItem[] = [];
    
    // Comparar breakdown items
    originalScore.breakdown.forEach(originalItem => {
      const newItem = newScore.breakdown.find(item => item.key === originalItem.key);
      if (newItem) {
        const delta = newItem.contribucion - originalItem.contribucion;
        if (Math.abs(delta) > 0.1) { // Solo mostrar cambios significativos
          waterfall.push({
            factor: originalItem.nombre,
            contribucion: delta,
            tipo: delta > 0 ? 'POSITIVO' : 'NEGATIVO'
          });
        }
      }
    });

    return waterfall;
  }
}
