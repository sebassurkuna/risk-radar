import { Component, signal, computed, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScoreCardComponent } from '../score-card/score-card.component';
import { CompanySelectorModalComponent } from '../company-selector-modal/company-selector-modal.component';
import { FactorBreakdownComponent } from '../factor-breakdown/factor-breakdown.component';
import { SectorComparisonComponent } from '../sector-comparison/sector-comparison.component';
import { SimulationPanelComponent } from '../simulation-panel/simulation-panel.component';
import { ScoreHistoryComponent } from '../score-history/score-history.component';
import { DataService } from '../../services/data.service';
import { 
  Company, 
  Score, 
  IndicatorValue, 
  CompanyProfile, 
  CreditInfo, 
  CompanyKPIs, 
  ScoreHistory, 
  SectorComparison, 
  Evidence,
  SimulationParameters,
  SimulationResults,
  PeerCompany
} from '../../models/types';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CompanySelectorModalComponent,
    FactorBreakdownComponent,
    SectorComparisonComponent,
    SimulationPanelComponent,
    ScoreHistoryComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
  // Signals básicos
  isLoading = signal(false);
  selectedCompany = signal<Company | null>(null);
  companyScore = signal<Score | null>(null);
  showCompanyModal = signal(false);
  searchTerm = signal('');
  companies = signal<Company[]>([]);
  companyIndicators = signal<IndicatorValue[]>([]);

  // Nuevos signals para funcionalidades del dashboard
  companyProfile = signal<CompanyProfile | null>(null);
  creditInfo = signal<CreditInfo | null>(null);
  companyKPIs = signal<CompanyKPIs | null>(null);
  scoreHistory = signal<ScoreHistory[]>([]);
  sectorComparison = signal<SectorComparison | null>(null);
  evidences = signal<Evidence[]>([]);

  // Estados de UI
  showSimulator = signal(false);
  showEvidenceModal = signal(false);
  showFullCalculation = signal(false);
  activeView = signal<'overview' | 'breakdown' | 'comparison' | 'history'>('overview');

  // Simulación
  simulationResults = signal<SimulationResults | null>(null);
  
  @ViewChild(SimulationPanelComponent) simulationPanel?: SimulationPanelComponent;

  // Hacer Math disponible en el template
  Math = Math;

  // Computed para empresas filtradas
  filteredCompanies = computed(() => {
    const search = this.searchTerm().toLowerCase();
    if (!search) return this.companies();
    
    return this.companies().filter(company => 
      company.nombre.toLowerCase().includes(search) ||
      company.sector.toLowerCase().includes(search)
    );
  });

  constructor(public dataService: DataService) {
    this.loadCompanies();
    // Seleccionar primera empresa por defecto
    this.dataService.getCompanies().subscribe(companies => {
      if (companies.length > 0) {
        this.selectCompany(companies[0]);
      }
    });
  }

  private loadCompanies() {
    this.dataService.getCompanies().subscribe(companies => {
      this.companies.set(companies);
    });
  }

  onSearchInput(event: Event) {
    const target = event.target as HTMLInputElement;
    this.searchTerm.set(target.value);
  }

  selectCompany(company: Company) {
    this.selectedCompany.set(company);
    this.loadCompanyData(company);
  }

  openCompanySelector() {
    this.showCompanyModal.set(true);
  }

  closeCompanyModal() {
    this.showCompanyModal.set(false);
  }

  onCompanySelected(company: Company) {
    this.selectCompany(company);
    this.closeCompanyModal();
  }

  private loadCompanyData(company: Company) {
    this.isLoading.set(true);
    
    // Cargar todos los datos de la empresa
    this.dataService.getCompanyProfile(company.id).subscribe(profile => {
      this.companyProfile.set(profile);
      this.companyIndicators.set(profile.indicadores);
      this.companyScore.set(profile.ultimoScore);
      this.creditInfo.set(profile.creditInfo);
      this.companyKPIs.set(profile.kpis);
      this.scoreHistory.set(profile.scoreHistory);
      this.sectorComparison.set(profile.sectorComparison);
      this.evidences.set(profile.evidencias);
      this.isLoading.set(false);
    });
  }

  // Métodos para el simulador
  openSimulator() {
    this.showSimulator.set(true);
  }

  closeSimulator() {
    this.showSimulator.set(false);
    this.simulationResults.set(null);
  }

  onSimulate(parameters: SimulationParameters) {
    const indicators = this.companyIndicators();
    if (indicators.length > 0) {
      this.dataService.simulateScore(indicators, parameters).subscribe(results => {
        this.simulationResults.set(results);
        // Actualizar el panel de simulación si está disponible
        if (this.simulationPanel) {
          this.simulationPanel.updateResults(results);
        }
      });
    }
  }

  onSaveScenario(data: { name: string; parameters: SimulationParameters }) {
    // En una implementación real, esto guardaría el escenario
    console.log('Guardar escenario:', data);
  }

  onResetSimulation() {
    this.simulationResults.set(null);
  }

  // Métodos para evidencias
  showEvidence() {
    this.showEvidenceModal.set(true);
  }

  closeEvidenceModal() {
    this.showEvidenceModal.set(false);
  }

  showFullCalculationModal() {
    this.showFullCalculation.set(true);
  }

  closeFullCalculationModal() {
    this.showFullCalculation.set(false);
  }

  // Métodos para comparativo sectorial
  onSelectPeer(peer: PeerCompany) {
    console.log('Peer seleccionado:', peer);
    // Aquí se podría mostrar un modal con detalles del peer
  }

  onCopyScenario(data: { peer: PeerCompany; event: Event }) {
    console.log('Copiar escenario de:', data.peer);
    // Aquí se aplicarían los parámetros del peer al simulador
  }

  onOpenDetailedComparison() {
    console.log('Abrir comparativo detallado');
    // Aquí se abriría una vista más detallada
  }

  // Cambio de vista
  setActiveView(view: 'overview' | 'breakdown' | 'comparison' | 'history') {
    this.activeView.set(view);
  }

  getCompanyInitial(companyName: string): string {
    return companyName.charAt(0).toUpperCase();
  }

  getCompanyColor(sector: string): string {
    const colors: Record<string, string> = {
      'Technology': 'bg-green-600',
      'Retail': 'bg-purple-600', 
      'Finance': 'bg-yellow-600',
      'Healthcare': 'bg-blue-600',
      'Energy': 'bg-red-600'
    };
    return colors[sector] || 'bg-gray-600';
  }

  getScoreCategory(score: number): string {
    if (score >= 80) return 'Excelente';
    if (score >= 60) return 'Bueno';
    if (score >= 40) return 'Regular';
    if (score >= 20) return 'Malo';
    return 'Muy Malo';
  }

  getScoreColor(score: number): string {
    // Paleta de colores continua para el rango 0-100
    // Rojo -> Naranja -> Amarillo -> Verde claro -> Verde oscuro
    
    if (score <= 20) return '#DC2626'; // Rojo muy oscuro (Muy malo)
    if (score <= 40) {
      // Gradiente rojo a naranja
      const t = (score - 20) / 20;
      return this.interpolateColor('#DC2626', '#EA580C', t);
    }
    if (score <= 60) {
      // Gradiente naranja a amarillo
      const t = (score - 40) / 20;
      return this.interpolateColor('#EA580C', '#F59E0B', t);
    }
    if (score <= 80) {
      // Gradiente amarillo a verde claro
      const t = (score - 60) / 20;
      return this.interpolateColor('#F59E0B', '#84CC16', t);
    }
    // Gradiente verde claro a verde oscuro
    const t = (score - 80) / 20;
    return this.interpolateColor('#84CC16', '#059669', t);
  }

  private interpolateColor(color1: string, color2: string, factor: number): string {
    // Convierte hex a RGB
    const hex1 = color1.substring(1);
    const hex2 = color2.substring(1);
    
    const r1 = parseInt(hex1.substring(0, 2), 16);
    const g1 = parseInt(hex1.substring(2, 4), 16);
    const b1 = parseInt(hex1.substring(4, 6), 16);
    
    const r2 = parseInt(hex2.substring(0, 2), 16);
    const g2 = parseInt(hex2.substring(2, 4), 16);
    const b2 = parseInt(hex2.substring(4, 6), 16);
    
    // Interpola
    const r = Math.round(r1 + (r2 - r1) * factor);
    const g = Math.round(g1 + (g2 - g1) * factor);
    const b = Math.round(b1 + (b2 - b1) * factor);
    
    // Convierte de vuelta a hex
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }
}
