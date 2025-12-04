import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MoviesApiService } from '../../../shared/services/movies-api.service';
import { MovieWinner } from '../../../shared/models/dashboard.model';

@Component({
  selector: 'app-vencedores-por-ano',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './vencedores-por-ano.component.html',
  styleUrl: './vencedores-por-ano.component.scss'
})
export class VencedoresPorAnoComponent {
  private readonly moviesApiService = inject(MoviesApiService);

  anoBusca: number | null = null;
  vencedores = signal<MovieWinner[]>([]);
  displayedColumns = ['id', 'year', 'title'];
  carregando = signal(false);

  buscarVencedores(): void {
    if (!this.anoBusca) {
      return;
    }

    this.carregando.set(true);
    this.moviesApiService.buscarVencedoresPorAno(this.anoBusca).subscribe({
      next: (response) => {
        this.vencedores.set(Array.isArray(response) ? response : [response]);
        this.carregando.set(false);
      },
      error: (error) => {
        console.error('Erro ao carregar vencedores:', error);
        this.vencedores.set([]);
        this.carregando.set(false);
      }
    });
  }
}
