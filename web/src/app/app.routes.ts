import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Contact } from './pages/contact/contact';
import { SettingSelection } from './pages/setting-selection/setting-selection';
import { SettingDetail } from './pages/setting-detail/setting-detail';
import { EngagementRing } from './pages/engagement-ring/engagement-ring';
import { DiamondDetail } from './pages/diamond-detail/diamond-detail';
import { EngagementSummary } from './pages/engagement-summary/engagement-summary';
import { SettingCustom } from './pages/setting-custom/setting-custom';
import { SettingBespoke } from './pages/setting-bespoke/setting-bespoke';
import { SettingSummary } from './pages/setting-summary/setting-summary';
import { Cart } from './pages/cart/cart';
import { Favorites } from './pages/favorites/favorites';

export const routes: Routes = [
  { path: 'about', loadComponent: () => import('./pages/brand-content/brand-content').then(m => m.BrandContent), data: { page: 'about' } },
  { path: 'custom-jewelry', loadComponent: () => import('./pages/brand-content/brand-content').then(m => m.BrandContent), data: { page: 'custom' } },
  { path: 'diamond-guide', loadComponent: () => import('./pages/brand-content/brand-content').then(m => m.BrandContent), data: { page: 'diamonds' } },
  { path: 'faq', loadComponent: () => import('./pages/brand-content/brand-content').then(m => m.BrandContent), data: { page: 'faq' } },
  { path: 'policies', loadComponent: () => import('./pages/brand-content/brand-content').then(m => m.BrandContent), data: { page: 'policies' } },
  { path: 'jewelry', loadComponent: () => import('./pages/jewelry-catalog/jewelry-catalog').then(m => m.JewelryCatalog) },
  { path: 'jewelry/design/:id/summary', loadComponent: () => import('./pages/jewelry-catalog/jewelry-catalog').then(m => m.JewelryCatalog), data: {summary:true} },
  { path: 'jewelry/design/:id', loadComponent: () => import('./pages/jewelry-catalog/jewelry-catalog').then(m => m.JewelryCatalog) },
  { path: '', component: Home },
  { path: 'knowledge', loadComponent: () => import('./pages/knowledge/knowledge').then(m => m.Knowledge) },
  { path: 'knowledge/:id', loadComponent: () => import('./pages/knowledge/knowledge').then(m => m.Knowledge) },
  { path: 'contact', component: Contact },

  // Setting-first engagement ring configurator
  { path: 'jewelry/engagement-ring', component: SettingSelection },
  { path: 'jewelry/setting-detail', component: SettingDetail },
  { path: 'jewelry/diamond-selection', component: EngagementRing, data: { shapeLocked: true } },
  { path: 'jewelry/engagement-summary', component: EngagementSummary },

  // Standalone diamond browser (full shape filter, unrestricted)
  { path: 'diamonds', component: EngagementRing, data: { shapeLocked: false } },

  { path: 'jewelry/diamond-detail', component: DiamondDetail },

  { path: 'cart', component: Cart },
  { path: 'favorites', component: Favorites },
  { path: 'admin', redirectTo: '', pathMatch: 'full' },

  // Older ring-setting wizard (separate feature, untouched)
  { path: 'setting/custom', component: SettingCustom },
  { path: 'setting/bespoke', component: SettingBespoke },
  { path: 'setting/summary', component: SettingSummary },
];
