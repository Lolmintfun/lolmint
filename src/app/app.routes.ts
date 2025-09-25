import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('../app/layout/layout.component').then(m => m.LayoutComponent),
    children: [
      {path: '', loadComponent: () => import('./home-revamp/home-revamp.component').then(m => m.HomeRevampComponent),},
      {path:'create-coin',loadComponent: () => import('./modules/create-coin/create-coin.component').then((m) => m.CreateCoinComponent)},
      {path: 'advanced', loadComponent: () => import('./modules/advanced/advanced.component').then((m) => m.AdvancedComponent)},
      {path:'token/:id',loadComponent: () => import('./modules/meme-details-page/meme-details-page.component').then((m) => m.MemeDetailsPageComponent)},
      {path:'profile/:walletAddress', loadComponent: () => import('./modules/profile/profile.component').then((m) => m.ProfileComponent)},
      {path: 'referral/:walletAddress', loadComponent: () => import('./modules/referral/referral.component').then((m) => m.ReferralComponent),canActivate: [authGuard]},
      // {path:'**',loadComponent: () => import('./modules/notfound/notfound.component').then((m) => m.NotfoundComponent)}
    ],
  },      
  {path: 'home-new', loadComponent: () => import('./home-new/home-new.component').then(m => m.HomeNewComponent),},

  {
    path: 'coming-soon',
    loadComponent: () => import('../app/coming-soon/coming-soon.component').then(m => m.ComingSoonComponent),
  },
  //  this Route will be remove in future
  // {
  //   path: 'home-new',
  //   loadComponent: () => import('../app/home-new/home-new.component').then(m => m.HomeNewComponent),
  //   children: [
  //   ],
  // },
  {path:'**',loadComponent: () => import('./modules/notfound/notfound.component').then((m) => m.NotfoundComponent)}
];
