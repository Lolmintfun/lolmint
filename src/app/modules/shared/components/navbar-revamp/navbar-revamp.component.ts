import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, OnInit, Renderer2, signal } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../../../auth/service/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ProfileService } from '../../../services/profile.service';
import { FirstSixLettersPipe } from '../../../../pipes/first-six-letters.pipe';
import { SharedDataService } from '../../../../services/shared-data.service';
import { WalletService } from '../../../../services/wallet.service';
import { ModalService } from '../../../../services/modal.service';
import { ConnectWalletModalComponent } from '../../../connect-wallet-modal/connect-wallet-modal.component';
import { ToastrService } from 'ngx-toastr';
import { getBalance } from '@wagmi/core';
import { wagmiConfig } from '../../../../config/wagmi.config';

@Component({
  selector: 'app-navbar-revamp',
  standalone: true,
  imports: [CommonModule, FirstSixLettersPipe, ConnectWalletModalComponent],
  templateUrl: './navbar-revamp.component.html',
  styleUrl: './navbar-revamp.component.css',
})
export class NavbarRevampComponent implements OnInit {
  menuOpen = false;
  walletConnected: boolean = false;
  currentNetwork: string = '';
  isUnsupportedNetwork: boolean = false;
  username: string = '';
  walletAddress: string = '';
  profile: string = '';
  userId: string = '';
  referralId: string = '';
  isDisconnecting = signal<boolean>(false);

  dropdownOpen: boolean = false;
  howItWorksModal: boolean = false;
  balanceOf: string | any = null;
  availableBalance: number | any = null;
  symbol = environment.SYMBOL;
  protected twitter = environment.TWITTER
  protected telegram = environment.TELEGRAM
  protected tiktok = environment.TIKTOK
  isScrolled = false;

  @HostListener('window:scroll', [])
  onWindowScroll() {
    const scrollY = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    this.isScrolled = scrollY > 50;
  }
  

  constructor(
    private authService: AuthService,
    private renderer: Renderer2,
    private router: Router,
    private elementRef: ElementRef,
    private profileDataService: ProfileService,
    private sharedDataService: SharedDataService,
    private walletService: WalletService,
    private modalService: ModalService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
  ) {}

  async ngOnInit() {
   console.log('Navbar initialized');
    this.route.queryParams.subscribe((params) => {
      if (params['ref']) {
        this.referralId = params['ref'];
        localStorage.setItem('referralId', this.referralId);
        console.log('Referral ID from URL:', this.referralId);
      }
    });
     this.initializeWalletSubscriptions();
    this.profileUpdate();

   
  }

  /**
   * Initializes wallet subscriptions to track wallet connection status, network changes, and errors.
   * It updates the component state based on the wallet connection and network status.
   */
  private initializeWalletSubscriptions() {
    console.log('Initializing wallet subscriptions');
    this.walletService.account$.subscribe((account) => {
      console.log('Wallet account:', account);
      this.walletConnected = !!account?.isConnected;
      this.walletAddress = account?.address || '';
      this.currentNetwork = account?.chain?.name || '';

      if (this.walletConnected && this.walletAddress) {
        if(!this.isDisconnecting()) {
          console.log('Wallet address:', this.walletAddress);
        this.handleLogin(this.walletAddress);
        }
      } else {
        // this.resetUserState();
      }
    });

    this.walletService.chainId$.subscribe((chainId) => {
      this.isUnsupportedNetwork = chainId !== environment.CHAINS_ID;
      this.currentNetwork = chainId ? this.getChainName(chainId) : '';
    });

    this.walletService.error$.subscribe((error) => {
      if (error) {
        this.toastr.error(error.message, 'Error', {
          positionClass: 'toast-bottom-right',
        });
      }
    });
  }

  /**
   * Handles user login by checking the wallet address and updating the user state.
   * If a referral ID is present, it includes it in the login parameters.
   * @param walletAddress - The connected wallet address.
   */
  private async handleLogin(walletAddress: string) {
    try {
      const param: any = { walletAddress };
      if (this.referralId) {
        param.referredBy = this.referralId;
        param.isBeingReferred = true;
      }

     this.authService.checkRegisterLogin(param).subscribe({
        next: (response: any) =>{
           this.walletAddress = response.data.walletAddress;
      this.username = response.data.username;
      this.profile = response.data.profilePicture;
      this.userId = response.data._id;
      console.log('User data:', response.data);
      localStorage.setItem('referralCode', response.data.referalCode);
      localStorage.setItem('token', response.data.authToken);
      localStorage.setItem('userId', response.data._id);
      localStorage.setItem('walletAddress', this.walletAddress);
      localStorage.setItem('referralBy', response.data?.referredBy?.walletAddress || environment.ZERO_ADDRESS);
      this.fetchWalletBalance(this.walletAddress);

      this.modalService.close();
        } ,
        error: (error) => {
          console.error('Login failed:', error);
        }
      })
    } catch (error) {
      console.error('Login failed:', error);
      this.walletService.disconnectWallet();
    }
  }

  /**
   * Fetches the wallet balance for the given address and updates the balanceOf and availableBalance properties.
   * Logs the balance details to the console.
   * 
   * @param address - The wallet address for which to fetch the balance.
   * @returns A Promise that resolves to the available balance in a formatted number or null if the fetch operation fails.
   */
   async fetchWalletBalance(address: any): Promise<bigint | null> {
    try {
      console.log('Fetching balance for address:', address);
      const balance = await getBalance(wagmiConfig, {
        address: address,
        chainId: environment.CHAINS_ID as any,
      });
      this.balanceOf = balance; // balance.value is of type bigint
      console.log('Balance fetched:', this.balanceOf);
       this.availableBalance = parseFloat(this.balanceOf.formatted);
       console.log('Available Balance:',  this.availableBalance);
      return  this.availableBalance; // parseFloat(this.balanceOf.formatted);
    } catch (error) {
      console.error('Error fetching balance:', error);
      return null;
    }
  }

  /**
   * Resets the user state by clearing the wallet address, username, profile picture, and user ID.
   * It also removes the relevant items from local storage.
   * @remarks
   * This method is called when the user disconnects the wallet or logs out.
   */
  private resetUserState() {
    this.walletAddress = '';
    this.username = '';
    this.profile = '';
    this.userId = '';
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('walletAddress');
    localStorage.removeItem('referralCode');
  }

  /**
   * Gets the name of the blockchain network based on the chain ID.
   * @remarks
   * This method maps the chain ID to a human-readable network name.
   * If the chain ID is not recognized, it returns 'Unknown Network'.
   * @param chainId 
   * @returns 
   */
  private getChainName(chainId: number): string {
    const chainMap: { [key: number]: string } = {
      [environment.CHAINS_ID]: 'BSC Testnet',
    };
    return chainMap[chainId] || 'Unknown Network';
  }

  /**
   * Switches the network to the supported network defined in the environment configuration.
   * @remarks
   * This method uses the wallet service to switch the network and updates the UI accordingly.
   */
  async switchNetwork() {
    const success = await this.walletService.switchNetwork();
    if (success) {
      this.isUnsupportedNetwork = false;
      this.toastr.success('Network switched successfully', 'Success', {
        positionClass: 'toast-bottom-right',
      });
    }
  }

  /**
   * Toggles the visibility of the mobile menu.
   * @remarks
   * This method is used to open or close the mobile navigation menu.
   */
  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  /**
   * Opens the "How It Works" modal.
   * @remarks
   * This method is used to open the "How It Works" modal.
   */
  openModal() {
    this.howItWorksModal = true;
    this.renderer.setStyle(document.body, 'overflow', 'hidden');
  }

  /**
   * Closes the "How It Works" modal.
   * @remarks
   * This method is used to close the "How It Works" modal and restore the body's
   */
  closeModal() {
    this.howItWorksModal = false;
    this.renderer.removeStyle(document.body, 'overflow');
  }

  /**
   * Toggles the dropdown menu for user actions.
   * @remarks
   * This method is used to open or close the dropdown menu for user actions like profile, referral, and disconnect.
   */
  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  /**
   * Handles clicks outside the dropdown to close it.
   * @param event - The click event.
   * @remarks
   * This method listens for clicks outside the dropdown and closes it if the click is outside the component.
   */
  @HostListener('document:click', ['$event'])
  clickOutside(event: Event) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.dropdownOpen = false;
    }
  }

  /**
   * Navigates to the profile page of the connected wallet.
   * @remarks
   * This method is used to navigate to the user's profile page.
   */
  goToProfile() {
    this.dropdownOpen = false;
    this.menuOpen = false;
    this.router.navigate(['/profile', this.walletAddress]);
  }

  /**
   * Disconnects the wallet and resets the user state.
   * @remarks
   * This method is used to disconnect the wallet and clear the user data from local storage.
   */
async disconnectWallet(): Promise<void> {
  try {
    this.isDisconnecting.set(true);
    const removeItem = ['referralCode', 'token', 'userId', 'walletAddress', 'coin_creator', 'referralBy'];
    removeItem.forEach((item) => localStorage.removeItem(item));

    await this.walletService.disconnectWallet();
    this.resetUserState();
    this.menuOpen = false;
    this.dropdownOpen = false;
    this.authService.unSubscribe();

    const navigationExtras = this.referralId ? { queryParams: { ref: this.referralId } } : {};

    const currentUrl = this.router.url;
    const currentRoute = currentUrl.split('/')[1]; // Get first route segment

    if (currentRoute === 'create-coin' || currentRoute === 'profile') {
      this.router.navigate(['/'], navigationExtras);
    }

  } catch (error) {
    console.error('Error disconnecting wallet:', error);
    // Optionally show error notification
  }
}

  /**
   * Updates the profile data when the profile is updated.
   * @remarks
   * This method subscribes to profile updates and updates the component state accordingly.
   */
  profileUpdate() {
    this.profileDataService.profileUpdated$.subscribe((updatedProfile) => {
      if (updatedProfile) {
        this.profile = updatedProfile.profilePicture;
        this.username = updatedProfile.username;
      }
    });
  }

  /**
   * Navigates to the referral page with the connected wallet address.
   * @remarks
   * This method is used to navigate to the referral page.
   */
  goToReferral() {
    this.dropdownOpen = false;
    this.menuOpen = false;
    this.router.navigate(['/referral/', this.walletAddress]);
  }

  /**
   * Navigates back to the home page.
   * @remarks
   * This method is used to navigate back to the home page.
   */
  goBack() {
    this.router.navigate(['/']);
  }

  /**
   * Opens the connect wallet modal.
   * @remarks
   * This method is used to open the connect wallet modal for users to connect their wallets.
   */
  openConnectWallet(): void {
    this.isDisconnecting.set(false);
    this.modalService.open('crypto-modal');
  }
}