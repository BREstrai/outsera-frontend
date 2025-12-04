import { Component } from '@angular/core';
import { AnosMultiplosVencedoresComponent } from './anos-multiplos-vencedores/anos-multiplos-vencedores.component';
import { Top3EstudiosComponent } from './top-3-estudios/top-3-estudios.component';
import { IntervalosProdutoresComponent } from './intervalos-produtores/intervalos-produtores.component';
import { VencedoresPorAnoComponent } from './vencedores-por-ano/vencedores-por-ano.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    AnosMultiplosVencedoresComponent,
    Top3EstudiosComponent,
    IntervalosProdutoresComponent,
    VencedoresPorAnoComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {}
