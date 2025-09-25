import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, filter, firstValueFrom, from, take } from 'rxjs';
import {
  connect,
  disconnect,
  getAccount,
  reconnect,
  switchChain,
  watchAccount,
  watchChainId,
  type GetAccountReturnType,
} from '@wagmi/core';
import { injected, coinbaseWallet, walletConnect, metaMask } from '@wagmi/connectors';
import { bscTestnet } from '@wagmi/core/chains';
import { wagmiConfig } from '../config/wagmi.config';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class WalletService implements OnDestroy {
  private accountSubject = new BehaviorSubject<GetAccountReturnType | null>(null);
  private chainIdSubject = new BehaviorSubject<number | null>(null);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private errorSubject = new BehaviorSubject<Error | null>(null);
  private initializedSubject = new BehaviorSubject<boolean>(false); // New subject to track initialization

  account$ = this.accountSubject.asObservable();
  chainId$ = this.chainIdSubject.asObservable();
  loading$ = this.loadingSubject.asObservable();
  error$ = this.errorSubject.asObservable();
  initialized$ = this.initializedSubject.asObservable(); // Expose initialization state

  private unwatchAccount: () => void = () => {};
  private unwatchChainId: () => void = () => {};

  constructor(private toastr: ToastrService, private router: Router) {
    this.initialize();
  } 

private async initialize() {
    try {
      this.loadingSubject.next(true);
      await this.reconnectWallet();
      this.updateAccount();
      this.updateChainId();
      this.startWatchingAccount();
      this.startWatchingChainId();
      this.initializedSubject.next(true); // Signal initialization complete
    } catch (error) {
      this.handleConnectionError(error);
    } finally {
      this.loadingSubject.next(false);
    }
  }
  

  async waitForInitialization(): Promise<any> {
    return firstValueFrom(this.initialized$.pipe(
      filter(initialized => initialized)
    ));
  }

  /**
   * Cleans up all of the wallet service's subscriptions and resets all of its
   * state back to its initial values.
   * @returns None
   */
  unSubscribe() {
    this.unwatchAccount();
    this.unwatchChainId();
    this.accountSubject.next(null);
    this.chainIdSubject.next(null);
    this.loadingSubject.next(false);
    this.errorSubject.next(null);
  }

  /**
   * Updates the account state from the current account and
   * saved connection state in local storage.
   * If a saved connection state is found, it will attempt to
   * reconnect the wallet and update the account state.
   * If no saved connection state is found, it will update the
   * account state from the current account.
   * @returns None
   */
  updateAccount() {
    const account = getAccount(wagmiConfig);
    console.log('Current account:', account);
    this.accountSubject.next(account);
  }

  /**
   * Updates the chain ID state from the current account.
   * @returns None
   */
  private updateChainId() {
    const chainId = getAccount(wagmiConfig)?.chain?.id || null;
    this.chainIdSubject.next(chainId);
  }

  /**
   * Switches the wallet network to Holesky (id = 17000).
   * @returns true if successful, false if not.
   */
  async switchNetwork(): Promise<boolean> {
    try {
      await switchChain(wagmiConfig, { chainId: bscTestnet.id });
      return true;
    } catch (error) {
      this.handleConnectionError(error);
      return false;
    }
  }

  /**
   * Watches for changes to the current account and notifies the accountSubject
   * whenever it changes. This is done to keep the account state up to date and
   * notify components that are subscribed to the account$ observable.
   */
  private startWatchingAccount() {
    this.unwatchAccount = watchAccount(wagmiConfig, {
      onChange: (account) => {
        console.log('Account changed:', account);
        this.accountSubject.next(account);
      },
    });
  }

  /**
   * Watches for changes to the current chain ID and notifies the chainIdSubject
   * whenever it changes. This is done to keep the chain ID state up to date and
   * notify components that are subscribed to the chainId$ observable.
   */
  private startWatchingChainId() {
    this.unwatchChainId = watchChainId(wagmiConfig, {
      onChange: (chainId) => {
        this.chainIdSubject.next(chainId || null);
      },
    });
  }

/**
 * Checks if there is an active wallet connection.
 * 
 * @returns {boolean} True if the wallet is connected, otherwise false.
 */

  isConnected(): boolean {
    const account = getAccount(wagmiConfig);
    return account?.isConnected ?? false;
  }

  /**
   * Connects the wallet using the specified connector type and updates
   * the account and chain ID states upon successful connection. If an error
   * occurs during the connection process, it handles the error by updating
   * the errorSubject and displays an error notification.
   * 
   * @param connectorType - The type of wallet connector to be used for
   * connecting the wallet. It can be 'injected', 'coinbase', 'walletConnect',
   * or 'metaMask'.
   * @returns A subscription to the connection process, which updates the
   * account and chain ID states if successful, or handles the error if failed.
   */

  connectWallet(connectorType: 'injected' | 'coinbase' | 'walletConnect' | 'metaMask') {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    const connector =
      connectorType === 'metaMask'
        ? metaMask()
        : connectorType === 'injected'
        ? injected()
        : connectorType === 'coinbase'
        ? coinbaseWallet({ appName: environment.APP_NAME })
        : walletConnect({ projectId: environment.PROJECT_ID, showQrModal: true });

    return from(connect(wagmiConfig, { connector })).subscribe({
      next: (result) => {
        this.updateAccount();
        this.updateChainId();
        this.loadingSubject.next(false);
      },
      error: (error) => {
        this.handleConnectionError(error);
        this.loadingSubject.next(false);
      },
    });
  }

/**
 * Handles errors that may occur during the wallet connection process.
 * 
 * If the error is a UserRejectedRequestError, sets the error message to
 * "You rejected the wallet connection request.".
 * 
 * If the error message includes "wallet_requestPermission", sets the error
 * message to "Request Pending".
 * 
 * Otherwise, sets the error message to the error's message property.
 * 
 * @param error The error object to handle.
 */
private handleConnectionError(error: any): void {
  console.error('Wallet connection error:', error);
  console.error('Error details:', error?.details);
  console.log('Error name:', error?.name);
  console.log('Error message:', error?.message);

  let errorMessage = 'An unknown error occurred. Please try again.';

  const normalizedName = (error?.name || '').toLowerCase();
  const normalizedMessage = (error?.message || '').toLowerCase();

  if (
    normalizedName.includes('userrejectedrequesterror') ||
    normalizedMessage.includes('user rejected the request')
  ) {
    errorMessage = 'You rejected the wallet connection request.';
  } else if (normalizedMessage.includes('wallet_requestpermissions')) {
    errorMessage = 'Request pending. Please check your wallet.';
  } 
  this.toastr.error(errorMessage);
  // Emit the processed error
  // this.errorSubject.next(
  //   error instanceof Error ? error : new Error(errorMessage)
  // );
}

  /**
   * Disconnects the user's wallet and resets the account and chain ID states.
   * It also updates the loading and error states, and navigates to the home page
   * upon successful disconnection. If an error occurs during disconnection, it
   * handles the error by displaying an error notification.
   */

  disconnectWallet() {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return from(disconnect(wagmiConfig)).subscribe({
      next: () => {
        this.accountSubject.next(null);
        this.chainIdSubject.next(null);
        this.loadingSubject.next(false);
      },
      error: (error) => {
        this.handleConnectionError(error);
        this.loadingSubject.next(false);
      },
    });
  }


  /**
   * Reconnects the user's wallet using wagmi's built-in connectors.
   * When successful, it will update the account and chain ID state.
   * When failed, it will display an error notification.
   * @returns A promise that resolves when the reconnection attempt is finished.
   */
async reconnectWallet(): Promise<void> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    try {
      await reconnect(wagmiConfig);
      const account = getAccount(wagmiConfig);
      console.log('Reconnected account:', account);

      if (account?.address && account.status === 'connected') {
        console.log('Reconnected to wallet:', account.address);
        this.accountSubject.next(account);
        this.chainIdSubject.next(account.chainId || null);
      } else {
        console.warn('No valid account found after reconnection');
        this.accountSubject.next(null);
        this.chainIdSubject.next(null);
      }
    } catch (error) {
      console.error('Failed to reconnect wallet:', error);
      this.handleConnectionError(error);
    } finally {
      this.loadingSubject.next(false);
    }
  }


  ngOnDestroy() {
    this.unSubscribe();
  }
}