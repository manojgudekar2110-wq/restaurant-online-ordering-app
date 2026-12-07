import { enableProdMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';
import { environment } from './environments/environment';

if (environment.production) {
  enableProdMode();
}

// Standalone bootstrap: no root NgModule. Providers live in app.config.ts, routes in app.routes.ts.
bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));
