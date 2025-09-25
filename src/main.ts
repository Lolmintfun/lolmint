import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

// Mock ClientAnalytics to prevent telemetry calls to https://cca-lite.coinbase.com/metrics
(window as any).ClientAnalytics = {
  init: () => console.log('ClientAnalytics.init mocked'),
  identify: () => console.log('ClientAnalytics.identify mocked'),
  PlatformName: { web: 'web' },
  logEvent: () => console.log('ClientAnalytics.logEvent mocked'), // Add common telemetry methods
  track: () => console.log('ClientAnalytics.track mocked')
};

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
