import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MoviesApiService } from '../../shared/services/movies-api.service';
import { Movie } from '../../shared/models/movie.model';

@Component({
  selector: 'app-lista',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './lista.component.html',
  styleUrl: './lista.component.scss'
})
export class ListaComponent implements OnInit {
  private readonly moviesApiService = inject(MoviesApiService);

  displayedColumns: string[] = ['id', 'year', 'title', 'winner'];
  displayedColumnsFilter: string[] = ['id-filter', 'year-filter', 'title-filter', 'winner-filter'];
  filmes = signal<Movie[]>([]);
  totalElementos = signal(0);
  tamanhoPagina = signal(15);
  indicePagina = signal(0);
  carregando = signal(false);

  filtroVencedor: string = '';
  filtroAno: number | null = null;

  ngOnInit(): void {
    this.carregarFilmes();
  }

  carregarFilmes(): void {
    this.carregando.set(true);

    const vencedor = this.filtroVencedor === 'yes' ? true :
      this.filtroVencedor === 'no' ? false : undefined;

    this.moviesApiService
      .buscarFilmes(this.indicePagina(), this.tamanhoPagina(), this.filtroAno || undefined, vencedor)
      .subscribe({
        next: (response) => {
          this.filmes.set(response.content);
          this.totalElementos.set(response.totalElements);
          this.carregando.set(false);
        },
        error: (error) => {
          console.error('Erro ao carregar filmes:', error);
          this.carregando.set(false);
        }
      });
  }

  onPageChange(event: PageEvent): void {
    this.indicePagina.set(event.pageIndex);
    this.tamanhoPagina.set(event.pageSize);
    this.carregarFilmes();
  }

  onYearFilterChange(): void {
    this.indicePagina.set(0);
    this.carregarFilmes();
  }

  onWinnerFilterChange(): void {
    this.indicePagina.set(0);
    this.carregarFilmes();
  }

  clearFilters(): void {
    this.filtroAno = null;
    this.filtroVencedor = '';
    this.indicePagina.set(0);
    this.carregarFilmes();
  }
}
