import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { ProducerIntervalResponse } from '../../../shared/models/dashboard.model';
import { MoviesApiService } from '../../../shared/services/movies-api.service';
import { IntervalosProdutoresComponent } from './intervalos-produtores.component';

describe('IntervalosProdutoresComponent', () => {
  let component: IntervalosProdutoresComponent;
  let fixture: ComponentFixture<IntervalosProdutoresComponent>;
  let moviesApiService: jasmine.SpyObj<MoviesApiService>;

  const mockResponse: ProducerIntervalResponse = {
    min: [
      {
        producer: 'Joel Silver',
        interval: 1,
        previousWin: 1990,
        followingWin: 1991
      }
    ],
    max: [
      {
        producer: 'Matthew Vaughn',
        interval: 13,
        previousWin: 2002,
        followingWin: 2015
      }
    ]
  };

  beforeEach(async () => {
    const moviesApiServiceSpy = jasmine.createSpyObj('MoviesApiService', [
      'buscarIntervalosProdutores'
    ]);

    await TestBed.configureTestingModule({
      imports: [IntervalosProdutoresComponent, BrowserAnimationsModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MoviesApiService, useValue: moviesApiServiceSpy }
      ]
    }).compileComponents();

    moviesApiService = TestBed.inject(MoviesApiService) as jasmine.SpyObj<MoviesApiService>;
    moviesApiService.buscarIntervalosProdutores.and.returnValue(of(mockResponse));

    fixture = TestBed.createComponent(IntervalosProdutoresComponent);
    component = fixture.componentInstance;
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve inicializar com valores padrão', () => {
    expect(component.produtoresMax()).toEqual([]);
    expect(component.produtoresMin()).toEqual([]);
    expect(component.displayedColumns).toEqual(['producer', 'interval', 'previousWin', 'followingWin']);
    expect(component.carregando()).toBe(false);
  });

  it('deve carregar dados ao inicializar', () => {
    fixture.detectChanges();

    expect(moviesApiService.buscarIntervalosProdutores).toHaveBeenCalled();
    expect(component.produtoresMax()).toEqual(mockResponse.max);
    expect(component.produtoresMin()).toEqual(mockResponse.min);
    expect(component.carregando()).toBe(false);
  });

  it('deve tratar erro ao carregar dados', () => {
    const errorSpy = spyOn(console, 'error');
    moviesApiService.buscarIntervalosProdutores.and.returnValue(
      throwError(() => new Error('Erro ao buscar intervalos'))
    );

    fixture.detectChanges();

    expect(errorSpy).toHaveBeenCalled();
    expect(component.carregando()).toBe(false);
  });

  it('deve processar corretamente resposta com múltiplos produtores no intervalo máximo', () => {
    const multipleMaxResponse: ProducerIntervalResponse = {
      min: [{ producer: 'Producer A', interval: 1, previousWin: 2000, followingWin: 2001 }],
      max: [
        { producer: 'Producer B', interval: 10, previousWin: 2000, followingWin: 2010 },
        { producer: 'Producer C', interval: 10, previousWin: 2005, followingWin: 2015 }
      ]
    };
    moviesApiService.buscarIntervalosProdutores.and.returnValue(of(multipleMaxResponse));

    fixture.detectChanges();

    expect(component.produtoresMax().length).toBe(2);
  });

  it('deve processar corretamente resposta com múltiplos produtores no intervalo mínimo', () => {
    const multipleMinResponse: ProducerIntervalResponse = {
      min: [
        { producer: 'Producer A', interval: 1, previousWin: 2000, followingWin: 2001 },
        { producer: 'Producer B', interval: 1, previousWin: 2005, followingWin: 2006 }
      ],
      max: [{ producer: 'Producer C', interval: 10, previousWin: 2000, followingWin: 2010 }]
    };
    moviesApiService.buscarIntervalosProdutores.and.returnValue(of(multipleMinResponse));

    fixture.detectChanges();

    expect(component.produtoresMin().length).toBe(2);
  });

  it('deve processar corretamente resposta vazia', () => {
    const emptyResponse: ProducerIntervalResponse = { min: [], max: [] };
    moviesApiService.buscarIntervalosProdutores.and.returnValue(of(emptyResponse));

    fixture.detectChanges();

    expect(component.produtoresMax()).toEqual([]);
    expect(component.produtoresMin()).toEqual([]);
    expect(component.carregando()).toBe(false);
  });
});
