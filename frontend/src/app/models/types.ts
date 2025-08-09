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

// Nuevos tipos para las funcionalidades del dashboard

// Información de crédito completa
export interface CreditInfo {
  score: number; // 0-100
  pdEstimada: number; // Probabilidad de default (0-1)
  limiteRecomendado: number; // En moneda
  ultimaActualizacion: Date;
  version: string; // versión del modelo ej: "v1.3"
}

// KPIs principales para mostrar en cards
export interface CompanyKPIs {
  ventas12M: number;
  margen: number;
  liquidez: number;
  dso: number; // Days Sales Outstanding
  reputacionDigital: number; // 0-100
  numeroReferencias: number;
}

// Evidencias para justificar el score
export interface Evidence {
  id: string;
  tipo: 'ERP' | 'REVIEWS' | 'REFERENCIAS' | 'FINANCIERO';
  descripcion: string;
  fuente: string;
  fecha: Date;
  confianza: number; // 0-1
  linkDocumento?: string;
}

// Eventos para el timeline histórico
export interface TimelineEvent {
  fecha: Date;
  tipo: 'SCORE_CHANGE' | 'PAYMENT_ISSUE' | 'FINANCIAL_UPDATE' | 'REPUTATION_CHANGE';
  descripcion: string;
  impacto: number; // cambio en score
  detalles?: string;
}

// Datos históricos del score
export interface ScoreHistory {
  fecha: Date;
  score: number;
  eventos: TimelineEvent[];
}

// Comparación sectorial
export interface SectorComparison {
  percentiles: {
    p10: number;
    p25: number;
    p50: number;
    p75: number;
    p90: number;
  };
  posicionEmpresa: number; // percentil de la empresa
  ranking: number; // posición en el sector
  totalEmpresas: number;
  topPeers: PeerCompany[];
  bottomPeers: PeerCompany[];
}

export interface PeerCompany {
  id: string;
  nombre: string;
  score: number;
  kpis: Partial<CompanyKPIs>;
  cambioYoY: number; // cambio año a año en %
}

// Escenarios de simulación
export interface SimulationScenario {
  id: string;
  nombre: string;
  descripcion: string;
  parametros: SimulationParameters;
  resultados: SimulationResults;
  fechaCreacion: Date;
}

export interface SimulationParameters {
  ventasDelta: number; // % cambio en ventas
  reputacionDelta: number; // cambio absoluto en reputación
  dsoMejora: number; // mejora en días
  cumplimientoPagosDelta: number; // % cambio en cumplimiento
}

export interface SimulationResults {
  nuevoScore: number;
  deltaScore: number;
  nuevaPD: number;
  nuevoLimite: number;
  factoresAfectados: ScoreBreakdownItem[];
  waterfall: WaterfallItem[];
}

export interface WaterfallItem {
  factor: string;
  contribucion: number;
  tipo: 'POSITIVO' | 'NEGATIVO' | 'BASE';
}

// Auditoría y gobernanza
export interface AuditEntry {
  id: string;
  fecha: Date;
  usuario: string;
  accion: 'CALCULATE' | 'SIMULATE' | 'EXPORT' | 'MODEL_UPDATE';
  detalles: string;
  versionModelo: string;
  parametros?: any;
}

// Configuración de alertas
export interface Alert {
  id: string;
  tipo: 'SCORE_THRESHOLD' | 'PD_THRESHOLD' | 'SECTOR_CHANGE';
  umbral: number;
  activa: boolean;
  descripcion: string;
  fechaCreacion: Date;
  ultimaActivacion?: Date;
}

// Información completa de la empresa
export interface CompanyProfile {
  company: Company;
  creditInfo: CreditInfo;
  kpis: CompanyKPIs;
  scoreHistory: ScoreHistory[];
  evidencias: Evidence[];
  sectorComparison: SectorComparison;
  indicadores: IndicatorValue[];
  ultimoScore: Score;
}
