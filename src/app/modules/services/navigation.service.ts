import { Injectable } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class NavigationService {
  private navigationHistory: string[] = [];

  constructor(private router: Router) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.addToHistory(event.urlAfterRedirects);
      }
    });
  }

  /**
   * Adds a route to the navigation history, avoiding duplicates of the same base route.
   * Ensures `/home/profile/...` correctly navigates back to `/home`.
   */
  addToHistory(route: string): void {
    const currentRouteBase = this.extractBaseRoute(route);
    const lastRouteBase = this.navigationHistory.length
      ? this.extractBaseRoute(this.navigationHistory[this.navigationHistory.length - 1])
      : null;

    if (currentRouteBase !== lastRouteBase) {
      this.navigationHistory.push(route);
    }
  }

  /**
   * Navigates back to the previous unique base route.
   * Ensures `/home/profile/...` navigates back to `/home`, not `/`.
   * If navigating back from `/coin`, it redirects to `/home` instead.
   */
  goBack(): void {
    if (this.navigationHistory.length > 1) {
      this.navigationHistory.pop(); // Remove current route
      let previousRoute = this.navigationHistory[this.navigationHistory.length - 1];

      // If navigating back from `/home/profile/...`, go to `/home`
      // if (previousRoute.startsWith('/home/profile')) {
      //   previousRoute = '/home';
      // }
      // If previous route was `/coin`, go to `/home` instead
       if (previousRoute === '/create-coin') {
        previousRoute = '/';
      }

      this.router.navigateByUrl(previousRoute);
    } else {
      this.router.navigateByUrl('/'); // Default back to `/home`
    }
  }

  /**
   * Extracts the base route without parameters.
   * Ensures `/home/profile/...` is treated as `/home/profile` for history tracking.
   */
  private extractBaseRoute(route: string): string {
    const segments = route.split('?')[0].split('/').filter(Boolean);
  
    // Preserve the full profile path to distinguish different user profiles
    if (segments.length > 2 && segments[1] === 'profile') {
      return `/${segments[0]}/${segments[1]}/${segments[2]}`; // `/home/profile/123`
    }
  
    return segments.length > 2 ? `/${segments[0]}/${segments[1]}` : `/${segments.join('/')}`;
  }
  
}
