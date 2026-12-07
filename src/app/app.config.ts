import { APP_INITIALIZER, importProvidersFrom, inject } from '@angular/core';
import { ApplicationConfig } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { PreloadAllModules, provideRouter, withInMemoryScrolling, withPreloading } from '@angular/router';
import { ServiceWorkerModule } from '@angular/service-worker';
import { MessageService, PrimeNGConfig } from 'primeng/api';

import { FoodService } from '@core/services/food.service';
import { environment } from '../environments/environment';
import { APP_ROUTES } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      APP_ROUTES,
      withPreloading(PreloadAllModules),
      withInMemoryScrolling({ scrollPositionRestoration: 'disabled' }),
    ),
    provideAnimations(),

    importProvidersFrom(
      ServiceWorkerModule.register('ngsw-worker.js', {
        enabled: environment.production,
        registrationStrategy: 'registerWhenStable:30000',
      }),
    ),

    MessageService,

    {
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
