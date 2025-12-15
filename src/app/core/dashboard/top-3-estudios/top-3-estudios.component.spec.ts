import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { StudiosWithWinCountResponse } from '../../../shared/models/dashboard.model';
import { MoviesApiService } from '../../../shared/services/movies-api.service';
import { Top3EstudiosComponent } from './top-3-estudios.component';

describe('Top3EstudiosComponent', () => {
  let component: Top3EstudiosComponent;
  let fixture: ComponentFixture<Top3EstudiosComponent>;
  let moviesApiService: jasmine.SpyObj<MoviesApiService>;

  const mockResponse: StudiosWithWinCountResponse = {
    studios: [
      { name: 'Columbia Pictures', winCount: 7 },
      { name: 'Paramount Pictures', winCount: 6 },
      { name: 'Warner Bros.', winCount: 5 },
      { name: '20th Century Fox', winCount: 4 },
      { name: 'Universal Studios', winCount: 3 }
    ]
  };

  beforeEach(async () => {
    const moviesApiServiceSpy = jasmine.createSpyObj('MoviesApiService', [
      'buscarEstudiosComContagemVitorias'
    ]);

    await TestBed.configureTestingModule({
      imports: [Top3EstudiosComponent, BrowserAnimationsModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MoviesApiService, useValue: moviesApiServiceSpy }
      ]
    }).compileComponents();

    moviesApiService = TestBed.inject(MoviesApiService) as jasmine.SpyObj<MoviesApiService>;
    moviesApiService.buscarEstudiosComContagemVitorias.and.returnValue(of(mockResponse));

    fixture = TestBed.createComponent(Top3EstudiosComponent);
    component = fixture.componentInstance;
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve inicializar com valores padrão', () => {
    expect(component.topEstudios()).toEqual([]);
    expect(component.displayedColumns).toEqual(['name', 'winCount']);
    expect(component.carregando()).toBe(false);
  });

  it('deve carregar dados ao inicializar', () => {
    fixture.detectChanges();

    expect(moviesApiService.buscarEstudiosComContagemVitorias).toHaveBeenCalled();
    expect(component.carregando()).toBe(false);
  });

  it('deve limitar a exibição aos top 3 estúdios', () => {
    fixture.detectChanges();

    expect(component.topEstudios().length).toBe(3);
    expect(component.topEstudios()[0].name).toBe('Columbia Pictures');
    expect(component.topEstudios()[1].name).toBe('Paramount Pictures');
    expect(component.topEstudios()[2].name).toBe('Warner Bros.');
  });

  it('deve tratar erro ao carregar dados', () => {
    const errorSpy = spyOn(console, 'error');
    moviesApiService.buscarEstudiosComContagemVitorias.and.returnValue(
      throwError(() => new Error('Erro ao buscar estúdios'))
    );

    fixture.detectChanges();

    expect(errorSpy).toHaveBeenCalled();
    expect(component.carregando()).toBe(false);
  });

  it('deve processar corretamente resposta com menos de 3 estúdios', () => {
    const smallResponse: StudiosWithWinCountResponse = {
      studios: [
        { name: 'Studio A', winCount: 5 },
        { name: 'Studio B', winCount: 3 }
      ]
    };
    moviesApiService.buscarEstudiosComContagemVitorias.and.returnValue(of(smallResponse));

    fixture.detectChanges();

    expect(component.topEstudios().length).toBe(2);
  });

  it('deve processar corretamente resposta vazia', () => {
    const emptyResponse: StudiosWithWinCountResponse = { studios: [] };
    moviesApiService.buscarEstudiosComContagemVitorias.and.returnValue(of(emptyResponse));

    fixture.detectChanges();

    expect(component.topEstudios()).toEqual([]);
    expect(component.carregando()).toBe(false);
  });
});
