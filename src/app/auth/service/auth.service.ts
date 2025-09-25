import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private walletAddressSubject = new Subject<string | null>();
  walletAddress$ = this.walletAddressSubject.asObservable();

  constructor(private http: HttpClient) { }

  /**
   * Checks if the user with the given wallet address is registered or not.
   * If not, it creates a new user.
   * @param walletAddress The wallet address to be checked.
   * @returns The user data if the user is registered, or the newly created user data if the user is not registered.
   */
  public checkRegisterLogin(param: any){
    return this.http.post(`${environment.API_BASE_URL}users/signup`,param);
  }

  /**
   * Updates the current wallet address.
   * @param address The new wallet address to be set, or null to clear the address.
   */
  setWalletAddress(address: string | null): void {
    this.walletAddressSubject.next(address);
  }

  /**
   * Clears the current wallet address.
   */
  unSubscribe() {
    this.walletAddressSubject.next(null);
  }
}
