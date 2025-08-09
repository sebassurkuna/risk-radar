import { Component, EventEmitter, Output, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../services/data.service';
import { Company } from '../../models/types';

@Component({
  selector: 'app-company-selector-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './company-selector-modal.component.html',
  styleUrl: './company-selector-modal.component.css'
})
export class CompanySelectorModalComponent implements OnInit {
  @Output() companySelected = new EventEmitter<Company>();
  @Output() closed = new EventEmitter<void>();

  companies = signal<Company[]>([]);
  filteredCompanies = signal<Company[]>([]);
  searchTerm = signal('');
  isLoading = signal(true);

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.loadCompanies();
  }

  loadCompanies(): void {
    this.isLoading.set(true);
    this.dataService.getCompanies().subscribe({
      next: (companies) => {
        this.companies.set(companies);
        this.filteredCompanies.set(companies);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading companies:', error);
        this.isLoading.set(false);
      }
    });
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target) {
      this.onSearchChange(target.value);
    }
  }

  onSearchChange(term: string): void {
    this.searchTerm.set(term);
    const filtered = this.companies().filter(company => 
      company.nombre.toLowerCase().includes(term.toLowerCase()) ||
      company.sector.toLowerCase().includes(term.toLowerCase())
    );
    this.filteredCompanies.set(filtered);
  }

  selectCompany(company: Company): void {
    this.companySelected.emit(company);
  }

  closeModal(): void {
    this.closed.emit();
  }

  onBackdropClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.closeModal();
    }
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.closeModal();
    }
  }
}
