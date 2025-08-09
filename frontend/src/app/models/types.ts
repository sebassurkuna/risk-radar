export type IndicatorKey =
  | 'rentabilidadROE'
  | 'rentabilidadROA'
  | 'liquidezCorriente'
  | 'apalancamiento'
  | 'coberturaIntereses'
  | 'margenNeto'
  | 'crecimientoIngresos'
  | 'cumplimientoPagos';

export interface Company {
  id: string;
  nombre: string;
  sectorId: string;
  sector: string; // nombre del sector
}

export interface IndicatorValue {
  key: IndicatorKey;
  valor: number;
  unidad?: string; // %, ratio, etc.
}

export interface CompanyIndicators {
  companyId: string;
  periodo: string; // p.ej. '2024Q4'
  indicadores: IndicatorValue[];
}

export interface SectorStats {
  sectorId: string;
  periodo: string;
  promedio: Record<IndicatorKey, number>;
}

export interface ScoreBreakdownItem {
  key: IndicatorKey;
  peso: number; // 0..1
  contribucion: number; // peso * f(valor)
  nombre: string; // nombre legible del indicador
}

export interface Score {
  total: number; // 0..100
  breakdown: ScoreBreakdownItem[];
}

export interface CompanyComparison {
  company: CompanyIndicators;
  sector: SectorStats;
  differences: Record<IndicatorKey, {
    absolute: number;
    relative: number; // porcentaje
  }>;
}

// Información para simulación
export interface SimulationState {
  originalIndicators: IndicatorValue[];
  currentIndicators: IndicatorValue[];
  originalScore: Score;
  currentScore: Score;
  isSimulating: boolean;
}

// Configuración de indicadores para UI
export interface IndicatorConfig {
  key: IndicatorKey;
  nombre: string;
  descripcion: string;
  unidad: string;
  formatoDisplay: string; // ej: "0.00", "0.0%"
  esMejorMayor: boolean; // true si mayor valor es mejor
  rangoIdeal: { min: number; max: number };
  simulable: boolean; // si se puede simular en el panel
}
