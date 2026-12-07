import { APP_INITIALIZER, importProvidersFrom, inject } from '@angular/core';
import { ApplicationConfig } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { PreloadAllModules, provideRouter, withInMemoryScrolling, withPreloading } from '@angular/router';
import { ServiceWorkerModule } from '@angular/service-worker';
import { MessageService, PrimeNGConfig } from 'primeng/api';

import { FoodService } from '@core/services/food.service';
import { environment } from '../environments/environment';
import { APP_ROUTES } from './app.routes';

/** Application-wide providers, passed to `bootstrapApplication` in `main.ts`. */
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      APP_ROUTES,
      // Pages are tiny; preloading them makes every tap instant and lets the app work offline.
      withPreloading(PreloadAllModules),
      // Needed for the router's `Scroll` events, which carry the position to restore on Back.
      // The scrolling itself is done by AppComponent, so filter changes and opening a dish
      // (query-param-only navigations) don't jump to the top.
      withInMemoryScrolling({ scrollPositionRestoration: 'disabled' }),
    ),
    provideAnimations(), // PrimeNG overlays (toast, dialog) animate

    // Angular 14 has no `provideServiceWorker()` yet (added in v15), so the module's providers are used.
    importProvidersFrom(
      ServiceWorkerModule.register('ngsw-worker.js', {
        // Not isDevMode(): in Angular 14, calling it while the app config is evaluated locks dev mode
        // and makes enableProdMode() in main.ts throw, leaving a blank page in production builds.
        enabled: environment.production,
        // Register once the app is stable so the SW never competes with first paint.
        registrationStrategy: 'registerWhenStable:30000',
      }),
    ),

    MessageService, // backs the app-wide <p-toast>

    {
      // The menu (assets/data/menu.json) is preloaded by index.html in parallel with the app's
      // scripts, so waiting for it here costs next to nothing and every page can read it synchronously.
      provide: APP_INITIALIZER,
      multi: true,
      useFactory: () => {
        const foods = inject(FoodService);
        return () => foods.load();
      },
    },
    {
      provide: APP_INITIALIZER,
      multi: true,
      useFactory: () => {
        const primeConfig = inject(PrimeNGConfig);
        return () => {
          primeConfig.ripple = true;
        };
      },
    },
  ],
};
