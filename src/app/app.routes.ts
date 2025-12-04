import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./core/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'list',
    loadComponent: () => import('./core/lista/lista.component').then(m => m.ListaComponent)
  }
];
