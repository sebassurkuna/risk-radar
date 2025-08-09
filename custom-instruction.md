# Risk Radar — Custom Instructions (Requisitos y guía de implementación)

Documento guía para el desarrollo del dashboard web de Risk Radar. Define requisitos de negocio y técnicos, modelos de datos asumidos, criterios de aceptación y lineamientos de UX/UI para una primera versión entregable en 3 días por 2 desarrolladores.

## Objetivo
Crear un dashboard web que permita:
- Seleccionar una empresa y visualizar sus indicadores clave.
- Mostrar un score justificable por los indicadores subyacentes.
- Comparar la empresa con su sector (promedios y diferencias).
- Simular cambios en indicadores clave y ver su impacto en el score.

## Alcance (v1)
- Front-end únicamente. Datos mockeados mediante funciones que luego serán reemplazadas por llamadas a un backend.
- Sin autenticación en v1.
- Responsive web (desktop-first, con adaptación a tablet/mobile básica), modo claro/oscuro.
- Lenguaje: TypeScript. Framework sugerido: Angular 18 (standalone) con SSR opcional, o SPA pura si se despliega sin Node. No hay lógica de negocio en servidor: el SSR (si se habilita) sólo renderiza.

## Requisitos de negocio
1) Selección de empresa
- Debe existir un pop-up/modal inicial que pida seleccionar la empresa a analizar.
- Debe permitirse cambiar la empresa desde el header posteriormente.

2) Indicadores clave
- Mostrar indicadores financieros clave: score crediticio (principal), rentabilidad, cumplimiento, liquidez, apalancamiento, crecimiento, entre otros (ver modelo de datos). 
- Deben mostrarse en tarjetas/tiles con valores actuales y variación vs promedio sectorial.

3) Score justificable
- El score debe estar visible junto a (o arriba de) los indicadores, con un bloque de “Justificación del score” que descomponga ponderaciones por indicador (contribución %). 
- Debe existir referencia cruzada: al pasar el mouse sobre un indicador, resaltar su contribución en el score y viceversa.

4) Comparativa sectorial
- Sección inferior con: 
  - Gráfico comparativo (barras/radar) entre empresa y promedio sectorial. 
  - Tabla de diferencias absolutas y relativas por indicador.

5) Simulación
- Controles (sliders/inputs) para modificar 2-4 indicadores clave y recalcular el score en cliente, mostrando el delta vs score original.
- Botón para “Restablecer” a valores originales.

## Requisitos técnicos
- Front-only: sin procesamiento de datos real; todo mock en funciones asíncronas. 
- Estructuras de datos: asumir interfaces en TypeScript; luego se refactorizarán si el backend difiere.
- Nombre del proyecto: risk-radar.
- Diseño: suave (bordes redondeados), paleta azul/blanco; modo oscuro; responsive.
- Performance: hasta miles de filas; no se espera tiempo real. 
- Accesibilidad básica: contraste suficiente, navegación por teclado en el modal.

## Arquitectura de front (sugerida)
- Framework: Angular 18 standalone + Tailwind CSS.
- Estado y datos:
  - Servicios con HttpClient (en v1 retornan mocks). 
  - Señales (signals) para estado local (empresa seleccionada, indicadores, simulación).
- UI:
  - Tailwind con `darkMode: 'class'`. 
  - Componentes atómicos (Card, Modal, Badge).
- Gráficos: ECharts (via `ngx-echarts`), render solo en cliente. 
- Tablas: HTML + Tailwind; virtualización opcional si crece.
- SSR (opcional): Angular Universal para SEO/perf de la primera carga. No ejecutar lógica de negocio en server, sólo render.

## Estructura de pantallas/componentes
- Shell/Layout
  - Header: selector de empresa (abre modal), switch de tema, título.
  - Sidebar (opcional v1): navegación básica.
- Modal Seleccionar Empresa
  - Buscador + lista de empresas mock.
- Dashboard
  - Hero score + justificación (breakdown de contribuciones).
  - Grid de indicadores claves (cards con valor, tendencia, badge de bueno/medio/riesgo).
  - Sección comparativa sectorial: 
    - Gráfico (empresa vs sector). 
    - Tabla de diferencias.
  - Panel de simulación: sliders/inputs, score recalculado, delta.

## Modelos de datos (asumidos v1)
```ts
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
}

export interface IndicatorValue {
  key: IndicatorKey;
  valor: number; // normalizado o escala original según key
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
}

export interface Score {
  total: number; // 0..100
  breakdown: ScoreBreakdownItem[];
}
```

Notas:
- Para la v1, se asume normalización interna por indicador en el cliente.
- El backend futuro puede devolver ya los indicadores normalizados y el score calculado; el front ajustará.

## Servicios mock (contrato v1)
```ts
// getCompanies(): lista básica para selector
async function getCompanies(): Promise<Company[]> { /* mock */ }

// getCompanyIndicators(companyId, periodo): valores por indicador
async function getCompanyIndicators(companyId: string, periodo: string): Promise<CompanyIndicators> { /* mock */ }

// getSectorStats(sectorId, periodo): promedios sectoriales
async function getSectorStats(sectorId: string, periodo: string): Promise<SectorStats> { /* mock */ }

// calculateScore(indicadores): lógica simple en cliente (para simulación)
function calculateScore(indicadores: IndicatorValue[]): Score { /* mock */ }
```

## Reglas de cálculo (mock v1)
- Score total en 0..100.
- Ponderaciones por indicador (suma = 1.0). Ejemplo inicial:
  - cumplimientoPagos 0.25, liquidezCorriente 0.15, apalancamiento 0.15,
    coberturaIntereses 0.1, margenNeto 0.1, rentabilidadROE 0.1,
    rentabilidadROA 0.1, crecimientoIngresos 0.05.
- Normalización básica por indicador (ejemplos):
  - Ratios “más es mejor” (ROE, ROA, liquidez, margen, crecimiento, cobertura): min-max clip y escala a 0..1.
  - Ratios “menos es mejor” (apalancamiento): invertir escala (1 - norm).
- Contribución = peso * norm(valor) * 100.
- Mostrar breakdown con contribuciones individuales y total.

Nota: Esta es una función placeholder para simulación. Se reemplazará por el cálculo oficial cuando el backend lo provea.

## Interacciones clave y criterios de aceptación
1) Modal de empresa
- Al cargar la app, si no hay empresa seleccionada, abrir modal.
- Buscar por nombre; seleccionar empresa; cerrar modal; refrescar dashboard.
- Accesible por teclado (Tab, Enter, Esc). 

2) Score y justificación
- Ver el score total prominente.
- Ver lista de contribuciones por indicador (peso y contribución). 
- Hover en un indicador resalta su contribución en el gráfico/score.

3) Indicadores clave
- Cards con: nombre, valor, unidad, badge de estado (verde/ámbar/rojo), variación vs sector.
- Click o hover en card sincroniza con justificación del score.

4) Comparativa sectorial
- Gráfico con dos series (empresa vs promedio sectorial) para 4-8 indicadores.
- Tabla con columnas: Indicador, Empresa, Sector Promedio, Diferencia (abs y %).

5) Simulación
- Sliders/inputs para modificar 2-4 indicadores (p.ej., liquidez, margen, apalancamiento, cumplimiento).
- Al mover un control, recalcular `calculateScore` y mostrar score simulado y delta.
- Botón “Restablecer” vuelve a los valores originales.

## Diseño/UI
- Estilo: moderno y suave. 
- Paleta (claro):
  - Fondo: #F8FAFC / #FFFFFF
  - Primario: gama azul (p.ej., #1D4ED8/#2563EB)
  - Texto: #0F172A / #334155
- Paleta (oscuro):
  - Fondo: #0B1220 / #111827
  - Texto: #E5E7EB
  - Accentos azules atenuados
- Bordes: radius md/lg (8–12px).
- Sombra suave en cards.
- Gráficos con fondo transparente; respetar tema.
- Responsive: grid fluido; en móvil, las secciones se apilan; el modal ocupa pantalla completa.

## Métricas de rendimiento
- LCP < 2.5s en desktop.
- TTI < 3s.
- Paquetes gráficos cargados sólo en cliente (import dinámico si es necesario).

## Telemetría (opcional v1)
- Events mínimos: empresa_seleccionada, simulacion_aplicada, export_intent (si se agrega export).

## Exportación (opcional, según decisión previa)
- Exportar a PDF del área del dashboard con html2canvas + jsPDF en cliente.
- Botón “Exportar PDF” en el header.

## Trazabilidad y DoD
- Cada requisito funcional arriba tiene su criterio de aceptación. 
- DoD v1:
  - Modal de selección funcional con lista mock. 
  - Score visible y breakdown interactivo.
  - Indicadores en cards con variación vs sector.
  - Gráfico comparativo y tabla de diferencias.
  - Simulación con recalculo de score y delta.
  - Modo claro/oscuro; responsive básico; accesibilidad mínima en modal.

## Roadmap de refactor (post v1)
- Integrar backend real (REST/GraphQL) y eliminar mocks.
- Ajustar modelos según API final.
- Paginación/virtualización si crece el volumen.
- Configuración de pesos/estrategia de scoring desde backend.
- Autenticación/roles si se requiere.

## Notas de implementación rápida (día 1-3)
- Día 1: layout + tema + modal + modelos + servicios mock + carga inicial.
- Día 2: cards indicadores + score + breakdown + comparativa (gráfico+tabla).
- Día 3: simulación + pulido UI/UX + accesibilidad básica + pruebas smoke.
