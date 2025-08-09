import { Component, signal, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Score } from '../../models/types';

interface HistoryEvent {
  date: string;
  type: 'SCORE_CHANGE' | 'AUDIT' | 'FINANCIAL_UPDATE' | 'REPUTATION_CHANGE';
  description: string;
  impact: number;
  details?: string;
}

@Component({
  selector: 'app-score-history',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './score-history.component.html',
  styleUrls: ['./score-history.component.css']
})
export class ScoreHistoryComponent {
  score = input.required<Score>();
  viewMode = signal<'chart' | 'timeline'>('chart');

  // Datos para el gráfico
  gridLines = [0, 25, 50, 75, 100];
  monthLabels = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];

  // Eventos históricos simulados
  historyEvents = computed<HistoryEvent[]>(() => [
    {
      date: '2024-01-15',
      type: 'SCORE_CHANGE',
      description: 'Mejora en indicadores financieros',
      impact: +45,
      details: 'Incremento en liquidez y reducción de deuda'
    },
    {
      date: '2024-01-10',
      type: 'AUDIT',
      description: 'Auditoría externa completada',
      impact: +20,
      details: 'Certificación ISO 27001 obtenida'
    },
    {
      date: '2024-01-05',
      type: 'FINANCIAL_UPDATE',
      description: 'Actualización de estados financieros',
      impact: -10,
      details: 'Ajustes menores en proyecciones'
    },
    {
      date: '2023-12-28',
      type: 'REPUTATION_CHANGE',
      description: 'Cambio en calificación de agencia',
      impact: +30,
      details: 'Moody\'s mejoró calificación de A- a A'
    }
  ]);

  // Puntos para el gráfico de línea
  scorePoints = [
    { x: 50, y: 150, score: 650, date: 'Ene 2024' },
    { x: 120, y: 130, score: 680, date: 'Feb 2024' },
    { x: 190, y: 110, score: 720, date: 'Mar 2024' },
    { x: 260, y: 95, score: 750, date: 'Abr 2024' },
    { x: 330, y: 80, score: 780, date: 'May 2024' },
    { x: 380, y: 60, score: 820, date: 'Jun 2024' }
  ];

  // Estadísticas calculadas
  scoreStats = computed(() => {
    const events = this.historyEvents();
    const totalChange = events.reduce((sum, event) => sum + event.impact, 0);
    const maxScore = Math.max(...this.scorePoints.map(p => p.score));
    
    return {
      trend: totalChange >= 0 ? `+${totalChange}` : `${totalChange}`,
      highest: maxScore,
      changes: events.length
    };
  });

  getScoreLinePoints(): string {
    return this.scorePoints.map(point => `${point.x},${point.y}`).join(' ');
  }

  getScorePoints() {
    return this.scorePoints;
  }

  getEventIcon(tipo: HistoryEvent['type']): string {
    const icons = {
      'SCORE_CHANGE': 'bg-blue-500',
      'AUDIT': 'bg-purple-500',
      'FINANCIAL_UPDATE': 'bg-green-500',
      'REPUTATION_CHANGE': 'bg-yellow-500'
    };
    return icons[tipo] || 'bg-gray-500';
  }
}
