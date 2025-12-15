import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { YearsWithMultipleWinnersResponse } from '../../../shared/models/dashboard.model';
import { MoviesApiService } from '../../../shared/services/movies-api.service';
import { AnosMultiplosVencedoresComponent } from './anos-multiplos-vencedores.component';

describe('AnosMultiplosVencedoresComponent', () => {
  let component: AnosMultiplosVencedoresComponent;
  let fixture: ComponentFixture<AnosMultiplosVencedoresComponent>;
  let moviesApiService: jasmine.SpyObj<MoviesApiService>;

  const mockResponse: YearsWithMultipleWinnersResponse = {
    years: [
      { year: 1986, winnerCount: 2 },
      { year: 1990, winnerCount: 2 },
      { year: 2000, winnerCount: 3 }
    ]
  };

  beforeEach(async () => {
    const moviesApiServiceSpy = jasmine.createSpyObj('MoviesApiService', [
      'buscarAnosComMultiplosVencedores'
    ]);

    await TestBed.configureTestingModule({
      imports: [AnosMultiplosVencedoresComponent, BrowserAnimationsModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MoviesApiService, useValue: moviesApiServiceSpy }
      ]
    }).compileComponents();

    moviesApiService = TestBed.inject(MoviesApiService) as jasmine.SpyObj<MoviesApiService>;
    moviesApiService.buscarAnosComMultiplosVencedores.and.returnValue(of(mockResponse));

    fixture = TestBed.createComponent(AnosMultiplosVencedoresComponent);
    component = fixture.componentInstance;
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve inicializar com valores padrão', () => {
    expect(component.anosComMultiplosVencedores()).toEqual([]);
    expect(component.displayedColumns).toEqual(['year', 'winnerCount']);
    expect(component.carregando()).toBe(false);
  });

  it('deve carregar dados ao inicializar', () => {
    fixture.detectChanges();

    expect(moviesApiService.buscarAnosComMultiplosVencedores).toHaveBeenCalled();
    expect(component.anosComMultiplosVencedores()).toEqual(mockResponse.years);
    expect(component.carregando()).toBe(false);
  });

  it('deve tratar erro ao carregar dados', () => {
    const errorSpy = spyOn(console, 'error');
    moviesApiService.buscarAnosComMultiplosVencedores.and.returnValue(
      throwError(() => new Error('Erro ao buscar anos'))
    );

    fixture.detectChanges();

    expect(errorSpy).toHaveBeenCalled();
    expect(component.carregando()).toBe(false);
  });

  it('deve processar corretamente resposta vazia', () => {
    const emptyResponse: YearsWithMultipleWinnersResponse = { years: [] };
    moviesApiService.buscarAnosComMultiplosVencedores.and.returnValue(of(emptyResponse));

    fixture.detectChanges();

    expect(component.anosComMultiplosVencedores()).toEqual([]);
    expect(component.carregando()).toBe(false);
  });
});
