import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MoviesApiService } from '../../../shared/services/movies-api.service';
import { ProducerInterval } from '../../../shared/models/dashboard.model';

@Component({
  selector: 'app-intervalos-produtores',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './intervalos-produtores.component.html',
  styleUrl: './intervalos-produtores.component.scss'
})
export class IntervalosProdutoresComponent implements OnInit {
  private readonly moviesApiService = inject(MoviesApiService);

  produtoresMax = signal<ProducerInterval[]>([]);
  produtoresMin = signal<ProducerInterval[]>([]);
  displayedColumns = ['producer', 'interval', 'previousWin', 'followingWin'];
  carregando = signal(false);

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados(): void {
    this.carregando.set(true);
    this.moviesApiService.buscarIntervalosProdutores().subscribe({
      next: (response) => {
        this.produtoresMax.set(response.max);
        this.produtoresMin.set(response.min);
        this.carregando.set(false);
      },
      error: (error) => {
        console.error('Erro ao carregar intervalos de produtores:', error);
        this.carregando.set(false);
      }
    });
  }
}
