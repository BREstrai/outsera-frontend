import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { MovieWinner } from '../../../shared/models/dashboard.model';
import { MoviesApiService } from '../../../shared/services/movies-api.service';
import { VencedoresPorAnoComponent } from './vencedores-por-ano.component';

describe('VencedoresPorAnoComponent', () => {
  let component: VencedoresPorAnoComponent;
  let fixture: ComponentFixture<VencedoresPorAnoComponent>;
  let moviesApiService: jasmine.SpyObj<MoviesApiService>;

  const mockWinners: MovieWinner[] = [
    {
      id: 1,
      year: 2000,
      title: 'Gladiator',
      studios: ['DreamWorks Pictures', 'Universal Pictures'],
      producers: ['Douglas Wick', 'David Franzoni', 'Branko Lustig'],
      winner: true
    },
    {
      id: 2,
      year: 2000,
      title: 'American Beauty',
      studios: ['DreamWorks Pictures'],
      producers: ['Bruce Cohen', 'Dan Jinks'],
      winner: true
    }
  ];

  beforeEach(async () => {
    const moviesApiServiceSpy = jasmine.createSpyObj('MoviesApiService', [
      'buscarVencedoresPorAno'
    ]);

    await TestBed.configureTestingModule({
      imports: [VencedoresPorAnoComponent, BrowserAnimationsModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MoviesApiService, useValue: moviesApiServiceSpy }
      ]
    }).compileComponents();

    moviesApiService = TestBed.inject(MoviesApiService) as jasmine.SpyObj<MoviesApiService>;
    moviesApiService.buscarVencedoresPorAno.and.returnValue(of(mockWinners));

    fixture = TestBed.createComponent(VencedoresPorAnoComponent);
    component = fixture.componentInstance;
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve inicializar com valores padrão', () => {
    expect(component.anoBusca).toBeNull();
    expect(component.vencedores()).toEqual([]);
    expect(component.displayedColumns).toEqual(['id', 'year', 'title']);
    expect(component.carregando()).toBe(false);
  });

  it('deve buscar vencedores quando anoBusca está definido', () => {
    component.anoBusca = 2000;
    component.buscarVencedores();

    expect(moviesApiService.buscarVencedoresPorAno).toHaveBeenCalledWith(2000);
    expect(component.vencedores()).toEqual(mockWinners);
    expect(component.carregando()).toBe(false);
  });

  it('não deve buscar vencedores quando anoBusca é null', () => {
    component.anoBusca = null;
    component.buscarVencedores();

    expect(moviesApiService.buscarVencedoresPorAno).not.toHaveBeenCalled();
  });

  it('deve tratar erro ao buscar vencedores', () => {
    const errorSpy = spyOn(console, 'error');
    moviesApiService.buscarVencedoresPorAno.and.returnValue(
      throwError(() => new Error('Erro ao buscar vencedores'))
    );

    component.anoBusca = 2000;
    component.buscarVencedores();

    expect(errorSpy).toHaveBeenCalled();
    expect(component.vencedores()).toEqual([]);
    expect(component.carregando()).toBe(false);
  });

  it('deve processar corretamente resposta vazia', () => {
    moviesApiService.buscarVencedoresPorAno.and.returnValue(of([]));

    component.anoBusca = 2020;
    component.buscarVencedores();

    expect(component.vencedores()).toEqual([]);
    expect(component.carregando()).toBe(false);
  });

  it('deve processar corretamente resposta com um único vencedor (objeto)', () => {
    const singleWinner: MovieWinner = {
      id: 1,
      year: 2000,
      title: 'Gladiator',
      studios: ['DreamWorks Pictures'],
      producers: ['Douglas Wick'],
      winner: true
    };
    moviesApiService.buscarVencedoresPorAno.and.returnValue(of(singleWinner as any));

    component.anoBusca = 2000;
    component.buscarVencedores();

    expect(Array.isArray(component.vencedores())).toBe(true);
    expect(component.vencedores().length).toBe(1);
  });
});
