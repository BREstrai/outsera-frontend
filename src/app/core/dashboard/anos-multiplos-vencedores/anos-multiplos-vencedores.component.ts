import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MoviesApiService } from '../../../shared/services/movies-api.service';
import { YearWithMultipleWinners } from '../../../shared/models/dashboard.model';

@Component({
  selector: 'app-anos-multiplos-vencedores',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './anos-multiplos-vencedores.component.html',
  styleUrl: './anos-multiplos-vencedores.component.scss'
})
export class AnosMultiplosVencedoresComponent implements OnInit {
  private readonly moviesApiService = inject(MoviesApiService);

  anosComMultiplosVencedores = signal<YearWithMultipleWinners[]>([]);
  displayedColumns = ['year', 'winnerCount'];
  carregando = signal(false);

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados(): void {
    this.carregando.set(true);
    this.moviesApiService.buscarAnosComMultiplosVencedores().subscribe({
      next: (response) => {
        this.anosComMultiplosVencedores.set(response.years);
        this.carregando.set(false);
      },
      error: (error) => {
        console.error('Erro ao carregar anos:', error);
        this.carregando.set(false);
      }
    });
  }
}
