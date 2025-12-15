import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PageEvent } from '@angular/material/paginator';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { PaginatedMovieResponse } from '../../shared/models/movie.model';
import { MoviesApiService } from '../../shared/services/movies-api.service';
import { ListaComponent } from './lista.component';

describe('ListaComponent', () => {
  let component: ListaComponent;
  let fixture: ComponentFixture<ListaComponent>;
  let moviesApiService: jasmine.SpyObj<MoviesApiService>;

  const mockPaginatedResponse: PaginatedMovieResponse = {
    content: [
      {
        id: 1,
        year: 1980,
        title: 'Filme Teste 1',
        studios: ['Studio A'],
        producers: ['Produtor A'],
        winner: true
      },
      {
        id: 2,
        year: 1981,
        title: 'Filme Teste 2',
        studios: ['Studio B'],
        producers: ['Produtor B'],
        winner: false
      }
    ],
    pageable: {
      sort: {
        sorted: false,
        unsorted: true
      },
      pageSize: 15,
      pageNumber: 0,
      offset: 0,
      paged: true,
      unpaged: false
    },
    totalElements: 2,
    last: true,
    totalPages: 1,
    first: true,
    sort: {
      sorted: false,
      unsorted: true
    },
    number: 0,
    numberOfElements: 2,
    size: 15
  };

  beforeEach(async () => {
    const moviesApiServiceSpy = jasmine.createSpyObj('MoviesApiService', ['buscarFilmes']);

    await TestBed.configureTestingModule({
      imports: [ListaComponent, BrowserAnimationsModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MoviesApiService, useValue: moviesApiServiceSpy }
      ]
    }).compileComponents();

    moviesApiService = TestBed.inject(MoviesApiService) as jasmine.SpyObj<MoviesApiService>;
    moviesApiService.buscarFilmes.and.returnValue(of(mockPaginatedResponse));

    fixture = TestBed.createComponent(ListaComponent);
    component = fixture.componentInstance;
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve inicializar com valores padrão', () => {
    expect(component.displayedColumns).toEqual(['id', 'year', 'title', 'winner']);
    expect(component.displayedColumnsFilter).toEqual(['id-filter', 'year-filter', 'title-filter', 'winner-filter']);
    expect(component.filmes()).toEqual([]);
    expect(component.totalElementos()).toBe(0);
    expect(component.tamanhoPagina()).toBe(15);
    expect(component.indicePagina()).toBe(0);
    expect(component.carregando()).toBe(false);
    expect(component.filtroVencedor).toBe('');
    expect(component.filtroAno).toBeNull();
  });

  it('deve carregar filmes ao inicializar', () => {
    fixture.detectChanges();

    expect(moviesApiService.buscarFilmes).toHaveBeenCalledWith(0, 15, undefined, undefined);
    expect(component.filmes()).toEqual(mockPaginatedResponse.content);
    expect(component.totalElementos()).toBe(2);
    expect(component.carregando()).toBe(false);
  });

  it('deve tratar erro ao carregar filmes', () => {
    const errorSpy = spyOn(console, 'error');
    moviesApiService.buscarFilmes.and.returnValue(
      throwError(() => new Error('Erro ao buscar filmes'))
    );

    fixture.detectChanges();

    expect(errorSpy).toHaveBeenCalled();
    expect(component.carregando()).toBe(false);
  });

  describe('Paginação', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('deve alterar página ao chamar onPageChange', () => {
      const pageEvent: PageEvent = {
        pageIndex: 1,
        pageSize: 20,
        length: 100
      };

      component.onPageChange(pageEvent);

      expect(component.indicePagina()).toBe(1);
      expect(component.tamanhoPagina()).toBe(20);
      expect(moviesApiService.buscarFilmes).toHaveBeenCalledWith(1, 20, undefined, undefined);
    });

    it('deve recarregar filmes ao mudar de página', () => {
      const initialCalls = moviesApiService.buscarFilmes.calls.count();

      const pageEvent: PageEvent = {
        pageIndex: 2,
        pageSize: 15,
        length: 100
      };

      component.onPageChange(pageEvent);

      expect(moviesApiService.buscarFilmes.calls.count()).toBe(initialCalls + 1);
    });
  });

  describe('Filtros', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('deve filtrar por ano', () => {
      component.filtroAno = 1980;
      component.onYearFilterChange();

      expect(component.indicePagina()).toBe(0);
      expect(moviesApiService.buscarFilmes).toHaveBeenCalledWith(0, 15, 1980, undefined);
    });

    it('deve filtrar por vencedor (yes)', () => {
      component.filtroVencedor = 'yes';
      component.onWinnerFilterChange();

      expect(component.indicePagina()).toBe(0);
      expect(moviesApiService.buscarFilmes).toHaveBeenCalledWith(0, 15, undefined, true);
    });

    it('deve filtrar por vencedor (no)', () => {
      component.filtroVencedor = 'no';
      component.onWinnerFilterChange();

      expect(component.indicePagina()).toBe(0);
      expect(moviesApiService.buscarFilmes).toHaveBeenCalledWith(0, 15, undefined, false);
    });

    it('deve resetar índice da página ao aplicar filtro de ano', () => {
      component.indicePagina.set(3);
      component.filtroAno = 1990;

      component.onYearFilterChange();

      expect(component.indicePagina()).toBe(0);
    });

    it('deve resetar índice da página ao aplicar filtro de vencedor', () => {
      component.indicePagina.set(2);
      component.filtroVencedor = 'yes';

      component.onWinnerFilterChange();

      expect(component.indicePagina()).toBe(0);
    });

    it('deve combinar filtros de ano e vencedor', () => {
      component.filtroAno = 1985;
      component.filtroVencedor = 'yes';

      component.carregarFilmes();

      expect(moviesApiService.buscarFilmes).toHaveBeenCalledWith(0, 15, 1985, true);
    });

    it('deve limpar todos os filtros ao chamar clearFilters', () => {
      component.filtroAno = 1990;
      component.filtroVencedor = 'yes';
      component.indicePagina.set(2);

      component.clearFilters();

      expect(component.filtroAno).toBeNull();
      expect(component.filtroVencedor).toBe('');
      expect(component.indicePagina()).toBe(0);
      expect(moviesApiService.buscarFilmes).toHaveBeenCalledWith(0, 15, undefined, undefined);
    });
  });
});
