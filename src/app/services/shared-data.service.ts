import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SharedDataService {

  private tokenDetailsSource = new BehaviorSubject<any>(null);
  tokenDetails$ = this.tokenDetailsSource.asObservable();

  constructor() { }

  /**
   * Updates the token details status.
   * @param status - A boolean indicating the new status of the token details.
   */
  updateTokenDetailsStatus(status: boolean) {
    this.tokenDetailsSource.next(status);
  }
}
