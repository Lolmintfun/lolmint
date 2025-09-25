import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LocalstroageService {

  constructor() { }

  /**
   * Retrieve the current wallet address from local storage.
   * @returns The current wallet address if there is one, or undefined if there is not.
   */
  getCurrectWalletAddress(){
    const wagmiStore = JSON.parse(localStorage.getItem('wagmi.store') || '{}');
    return wagmiStore.state?.data?.account
  }

  /**
   * Retrieve data from local storage.
   * @param data Key to retrieve data
   * @returns Data from local storage as JSON
   */
  getData(data: any) {
    const value = localStorage.getItem(data)
    return value
  }
}
