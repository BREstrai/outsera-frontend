import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  PaginatedMovieResponse,
  Movie
} from '../models/movie.model';
import {
  YearsWithMultipleWinnersResponse,
  StudiosWithWinCountResponse,
  ProducerIntervalResponse,
  MovieWinner
} from '../models/dashboard.model';

@Injectable({
  providedIn: 'root'
})
export class MoviesApiService {
  private readonly http: HttpClient = inject(HttpClient);
  private readonly API_URL = 'https://challenge.outsera.tech/api/movies';

  buscarFilmes(
    pagina: number = 0,
    tamanho: number = 15,
    ano?: number,
    vencedor?: boolean
  ): Observable<PaginatedMovieResponse> {
    let params = new HttpParams()
      .set('page', pagina.toString())
      .set('size', tamanho.toString());

    if (ano !== undefined && ano !== null) {
      params = params.set('year', ano.toString());
    }

    if (vencedor !== undefined && vencedor !== null) {
      params = params.set('winner', vencedor.toString());
    }

    return this.http.get<PaginatedMovieResponse>(this.API_URL, { params });
  }

  buscarAnosComMultiplosVencedores(): Observable<YearsWithMultipleWinnersResponse> {
    return this.http.get<YearsWithMultipleWinnersResponse>(
      `${this.API_URL}/yearsWithMultipleWinners`
    );
  }

  buscarEstudiosComContagemVitorias(): Observable<StudiosWithWinCountResponse> {
    return this.http.get<StudiosWithWinCountResponse>(
      `${this.API_URL}/studiosWithWinCount`
    );
  }

  buscarIntervalosProdutores(): Observable<ProducerIntervalResponse> {
    return this.http.get<ProducerIntervalResponse>(
      `${this.API_URL}/maxMinWinIntervalForProducers`
    );
  }

  buscarVencedoresPorAno(ano: number): Observable<MovieWinner[]> {
    const params = new HttpParams().set('year', ano.toString());
    return this.http.get<MovieWinner[]>(
      `${this.API_URL}/winnersByYear`,
      { params }
    );
  }
}
