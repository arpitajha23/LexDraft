import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    { path: '', redirectTo: 'generator', pathMatch: 'full' },
    { path: 'login', loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent) },
    { path: 'register', loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent) },
    {
        path: 'generator',
        loadComponent: () => import('./features/generator/generator.component').then(m => m.GeneratorComponent),
        // canActivate: [authGuard]
    },
    { path: '**', redirectTo: 'generator' }
];
