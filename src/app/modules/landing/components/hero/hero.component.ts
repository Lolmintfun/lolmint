import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, Inject ,OnInit,PLATFORM_ID} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';
import { TokenService } from '../../../../services/token.service';
import { formatDistanceToNowStrict } from 'date-fns';
import { AuthService } from '../../../../auth/service/auth.service';
import { ToastrService } from 'ngx-toastr';
import { LocalstroageService } from '../../../../services/localstroage.service';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule, CarouselModule, RouterLink],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css'
})
export class HeroComponent implements OnInit {
  customOptions: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: false,
    pullDrag: false,
    dots: true,
    navSpeed: 500,
    autoplay: true,
    autoplayTimeout: 3000,
    autoplaySpeed: 500,
    nav: false,
    lazyLoad:true,
    responsive: {
      0: {
        items: 1
      },
      768: {
        items: 1
      },
      1024: {
        items: 1
      }
    }
  }

  customOptions1: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: false,
    pullDrag: false,
    dots: false,
    navSpeed: 500,
    autoplay: true,
    autoplayTimeout: 3000,
    autoplaySpeed: 500,
    nav: false,
    lazyLoad:true,
    margin: 24,
    responsive: {
      0: {
        items: 1
      },
      640: {
        items: 1
      },
      768: {
        items: 2
      },
      1024: {
        items: 3
      }
    }
  }

  // Tab
  selectedTab = 0;
  tabs = [
    { title: 'Following' },
    { title: 'Trend' },
  ];
  isBrowser = false;
  topBondings: any[] = [];
  protected walletAddress: string | null = null;

  constructor(@Inject(PLATFORM_ID) private platformId: Object,
  private tokenService: TokenService,
  private router: Router,
  private authService: AuthService,
  private toastr: ToastrService,
  private localStorageService: LocalstroageService
  ){}

  ngOnInit(): void {
    this.walletAddress = this.localStorageService.getData('address');;
    this.authService.walletAddress$.subscribe(address => {
      if (address) {
        this.walletAddress = address;
      }
    })
    this.isBrowser = isPlatformBrowser(this.platformId);

    this.loadTopBonding();
  }

  
  /**
   * Loads top 3 tokens based on the bonding curve which listed on the dex recently.
   */
  loadTopBonding(){
    this.tokenService.getTopBonding().subscribe({
      next: (response) => {
        this.topBondings = response.data;

        this.topBondings.forEach(token => {
          const formatted = formatDistanceToNowStrict(new Date(token.createdAt));
          const [value, unit] = formatted.split(' ');
        
          if (unit.startsWith('second')) {
            token.formattedDate = `${value}s ago`;
          } else if (unit.startsWith('minute')) {
            token.formattedDate = `${value}m ago`;
          } else if (unit.startsWith('hour')) {
            token.formattedDate = `${value}h ago`;
          } else {
            token.formattedDate = `${formatted} ago`;
          }
        });
      }
    })
  }

  
  /**
   * Navigates to token page
   * @param token 
   */
  navigateToToken(token: string){
    this.router.navigate(['/token',token]);
  }

  
  /**
   * Navigates to profile
   * @param wallet 
   */
  navigateToProfile(wallet: string){
    this.router.navigate(['/profile', wallet]);
  }

  /**
   * Navigate to create coin page
   * @remarks
   * If wallet is not connected, shows an error message and does not navigate.
   */
  goToCreateCoin(){
     this.walletAddress = this.localStorageService.getData('walletAddress');

  // Check if wallet address exists and is valid
  if (this.walletAddress && this.walletAddress.trim() !== '') {
    console.log('Navigating to create-coin with wallet:', this.walletAddress);
    this.router.navigate(['/create-coin']);
  } else {
    console.warn('Wallet address not found or invalid');
    this.toastr.error('Please connect your wallet first.');
  }
  }
}
