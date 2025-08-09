import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SectorComparison, PeerCompany } from '../../models/types';

@Component({
  selector: 'app-sector-comparison',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sector-comparison.component.html',
  styleUrl: './sector-comparison.component.css'
})
export class SectorComparisonComponent {
  @Input() comparison: SectorComparison | null = null;
  @Input() companyScore: number | null = null;
  @Output() selectPeer = new EventEmitter<PeerCompany>();
  @Output() copyScenarioEvent = new EventEmitter<{ peer: PeerCompany; event: Event }>();
  @Output() openDetailedComparison = new EventEmitter<void>();

  activeTab = signal<'top' | 'bottom'>('top');

  getScoreColor(score: number): string {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-red-400';
  }

  copyScenario(peer: PeerCompany, event: Event) {
    event.stopPropagation();
    this.copyScenarioEvent.emit({ peer, event });
  }
}
