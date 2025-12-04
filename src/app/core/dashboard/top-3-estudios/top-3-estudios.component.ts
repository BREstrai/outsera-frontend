import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MoviesApiService } from '../../../shared/services/movies-api.service';
import { StudioWithWinCount } from '../../../shared/models/dashboard.model';

@Component({
  selector: 'app-top-3-estudios',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './top-3-estudios.component.html',
  styleUrl: './top-3-estudios.component.scss'
})
export class Top3EstudiosComponent implements OnInit {
  private readonly moviesApiService = inject(MoviesApiService);

  topEstudios = signal<StudioWithWinCount[]>([]);
  displayedColumns = ['name', 'winCount'];
  carregando = signal(false);

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados(): void {
    this.carregando.set(true);
    this.moviesApiService.buscarEstudiosComContagemVitorias().subscribe({
      next: (response) => {
        this.topEstudios.set(response.studios.slice(0, 3));
        this.carregando.set(false);
      },
      error: (error) => {
        console.error('Erro ao carregar estúdios:', error);
        this.carregando.set(false);
      }
    });
  }
}
