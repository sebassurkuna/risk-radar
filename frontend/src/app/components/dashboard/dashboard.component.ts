import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScoreCardComponent } from '../score-card/score-card.component';
import { CompanySelectorModalComponent } from '../company-selector-modal/company-selector-modal.component';
import { DataService } from '../../services/data.service';
import { Company, Score, IndicatorValue } from '../../models/types';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ScoreCardComponent,
    CompanySelectorModalComponent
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

  // Computed para métricas calculadas de la empresa seleccionada
  currentMetrics = computed(() => {
    const company = this.selectedCompany();
    if (!company) return null;

    const indicators = this.companyIndicators();
    if (!indicators.length) return null;

    // Simulamos métricas basadas en los indicadores
    const revenue = this.getMetricValue('crecimientoIngresos', indicators) * 1000 + 100; // Base 100M + crecimiento
    const profitMargin = this.getMetricValue('margenNeto', indicators) * 100;
    const debtEquityRatio = this.getMetricValue('apalancamiento', indicators);

    return {
      revenue: `$${Math.round(revenue)}M`,
      profitMargin: `${Math.round(profitMargin)}%`,
      debtEquityRatio: debtEquityRatio.toFixed(1)
    };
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

  private getMetricValue(indicatorKey: string, indicators: IndicatorValue[]): number {
    const indicator = indicators.find(ind => ind.key === indicatorKey);
    return indicator ? indicator.valor : 0;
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
    this.dataService.getCompanyIndicators(company.id).subscribe(data => {
      this.companyIndicators.set(data.indicadores);
      this.companyScore.set(this.dataService.calculateScore(data.indicadores));
      this.isLoading.set(false);
    });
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
