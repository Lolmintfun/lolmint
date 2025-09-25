import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { VerifyTokenServiceService } from '../../services/verify-token-service.service';
import { formatDistanceToNowStrict } from 'date-fns';
import { DecimalCutPipe } from '../../pipes/decimal-cut.pipe';
import { Router } from '@angular/router';
import { SocketService } from '../../services/socket.service';
import KeenSlider, { KeenSliderInstance } from 'keen-slider';
import 'keen-slider/keen-slider.min.css';


@Component({
  selector: 'app-slider',
  standalone: true,
  imports: [CommonModule,DecimalCutPipe],
  templateUrl: './slider.component.html',
  styleUrl: './slider.component.css'
})
export class SliderComponent implements OnInit, AfterViewInit {
  @ViewChild('sliderRef') sliderRef!: ElementRef<HTMLElement>;
  slider!: KeenSliderInstance | null;

 verifiedTokens: any[] = [];
 topMemeCoin: any[] = [];

constructor(
  private verifyTokenService: VerifyTokenServiceService,
  private router: Router,
  private socketService: SocketService
) { }

  ngOnInit(): void {
    this.getVerifiedTokens();
     this.socketService.listingTrades().subscribe((data) => {
      if(data){
        this.handleNewToken(data)
      }
    })
  }

  /**
   * Handles a new token from the socket and adds it to verifiedTokens if it matches the current filters.
   * @param tokenData - The token data received from the socket.
   */
  private handleNewToken(tokenData: any): void {
    if(!tokenData.buyTokenUserDetails && !tokenData.sellTokenUserDetails){
    
      // Transform the socket data into the Token interface format
      const newToken = {
        tokenImage: tokenData.tokenImage || 'default-image.png',
        userId: {
          profilePicture: tokenData.userId?.profilePicture || 'default-profile.png',
          username: tokenData.userId?.username || 'Unknown',
          walletAddress: tokenData.userId?.walletAddress,
        },
        createdAt: tokenData.createdAt,
        formattedDate: this.formatDate(tokenData.createdAt),
        tokenName: tokenData.tokenName,
        description: tokenData.description,
        marketCap: Number(tokenData.marketCap) || 0,
        tradingVolume: Number(tokenData.tradingVolume) || 0,
        isListed: tokenData.isListedOnDex || false,
        tokenWalletAddress: tokenData.token,
        isVerified: tokenData.isVerified
      };
    
      // Add the new token to the beginning of the list to make it visible
      this.verifiedTokens = [newToken, ...this.verifiedTokens];
    }
  }


    /**
     * Formats a date string to a human-readable format, such as "X minutes/hours ago".
     *
     * @param date - The date string to format.
     * @returns A string in the format "X minutes/hours ago" or "Unknown" if there is an error.
     */
    private formatDate(date: string): string {
      try {
        const formatted = formatDistanceToNowStrict(new Date(date));
        const [value, unit] = formatted.split(' ');
        if (unit.startsWith('second')) return `${value}s ago`;
        if (unit.startsWith('minute')) return `${value}m ago`;
        if (unit.startsWith('hour')) return `${value}h ago`;
        return `${formatted} ago`;
      } catch (error) {
        console.error('Error formatting date:', error);
        return 'Unknown';
      }
    }

  /**
   * Calls the VerifyTokenService to get the verified tokens. The response is used to fill
   * the verifiedTokens and topMemeCoin arrays. The createdAt timestamps in the tokens
   * are formatted to show the time from now (e.g. 1h ago, 2m ago, 3s ago).
   */
  getVerifiedTokens(){
    this.verifyTokenService.getVerifiedTokens().subscribe({
      next: (response: any) => {
        console.log("Verify token",response);
        this.verifiedTokens = response?.data?.verifiedTokens;
        this.topMemeCoin = response?.data?.topThreeTokens;
        this.verifiedTokens.forEach((verifiedToken) => {
          const formatted = formatDistanceToNowStrict(new Date(verifiedToken.createdAt));
          const [value, unit] = formatted.split(' ');
        
          if (unit.startsWith('second')) {
            verifiedToken.formattedDate = `${value}s ago`;
          } else if (unit.startsWith('minute')) {
            verifiedToken.formattedDate = `${value}m ago`;
          } else if (unit.startsWith('hour')) {
            verifiedToken.formattedDate = `${value}h ago`;
          } else {
            verifiedToken.formattedDate = `${formatted} ago`;
          }
        })
        this.topMemeCoin.forEach((topMemeCoin) => {
                  const formatted = formatDistanceToNowStrict(new Date(topMemeCoin.createdAt));
                  const [value, unit] = formatted.split(' ');
                
                  if (unit.startsWith('second')) {
                    topMemeCoin.formattedDate = `${value}s ago`;
                  } else if (unit.startsWith('minute')) {
                    topMemeCoin.formattedDate = `${value}m ago`;
                  } else if (unit.startsWith('hour')) {
                    topMemeCoin.formattedDate = `${value}h ago`;
                  } else {
                    topMemeCoin.formattedDate = `${formatted} ago`;
                  }
                })
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

/**
 * navigate to the profile page
 * @param walletAddress 
 */
  navigateToProfile(walletAddress: string){
    this.router.navigate(['/profile',walletAddress]);
  }

  /**
   * Navigate to the coin details page
   * @param tokenWalletAddress 
   */
  navigateToCoinDetail(tokenWalletAddress: string){
    this.router.navigate(['/token',tokenWalletAddress]);
  }


// speed control (pixels per second). Tweak this.
  private pixelsPerSecond = 70;

  // RAF
  private rafId: number | null = null;
  private lastTime = 0;
  private isPaused = false;

  
  ngAfterViewInit(): void {
    // Init Keen Slider
    this.slider = new KeenSlider(this.sliderRef.nativeElement, {
      loop: true,
      mode: 'free', // important for continuous feel
      defaultAnimation: { duration: 1000 }, // fallback for programmatic calls
      drag: true, // allow user drag
      rubberband: false,
      slides: {
        perView: 7, // default (large desktop)
        spacing: 16,
      },
      breakpoints: {
        '(max-width: 3000px)': {
          slides: { perView: 6, spacing: 22 },
        },
        '(max-width: 2800px)': {
          slides: { perView: 5.5, spacing: 22 },
        },
        '(max-width: 2560px)': {
          slides: { perView: 5, spacing: 22 },
        },
        '(max-width: 2200px)': {
          slides: { perView: 4.5, spacing: 22 },
        },
        '(max-width: 1920px)': {
          slides: { perView: 4, spacing: 20 },
        },
        '(max-width: 1700px)': {
          slides: { perView: 3.5, spacing: 20 },
        },
        '(max-width: 1440px)': {
          slides: { perView: 3, spacing: 16 },
        },
        '(max-width: 1200px)': {
          slides: { perView: 2.5, spacing: 12 },
        },
        '(max-width: 991px)': {
          slides: { perView: 2, spacing: 12 },
        },
        '(max-width: 640px)': {
          slides: { perView: 1.5, spacing: 12 },
        },
        '(max-width: 480px)': {
          slides: { perView: 1.25, spacing: 12 },
        },
        '(max-width: 420px)': {
          slides: { perView: 1, spacing: 12 },
        },
      },
    });

    // start RAF loop
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
    
    // pause when user interacts (drag)
    this.slider.on('dragStarted', () => (this.isPaused = true));
    this.slider.on('dragEnded', () => (this.isPaused = false));
  }

  private loop = (time: number) => {
    if (!this.slider) return;

    const dt = time - this.lastTime; // ms
    this.lastTime = time;

    // pause if needed
    if (!this.isPaused && !document.hidden) {
      // convert px/sec to track units (relative to viewport)
      // track.add expects distance in "viewport units" (relative to container size).
      // distance = (px / containerSize)
      const containerSize = this.slider.size || this.slider.container.offsetWidth || 1;
      const distanceInPx = (this.pixelsPerSecond * dt) / 1000;
      const distanceRelative = distanceInPx / containerSize;

      // move the track forward (negative or positive depending on direction)
      // we use track.add so it smoothly advances without snapping
      this.slider.track.add(distanceRelative);
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  // pause on hover
  @HostListener('mouseenter')
  onEnter() {
    this.isPaused = true;
  }
  @HostListener('mouseleave')
  onLeave() {
    this.isPaused = false;
    // reset lastTime to avoid big dt jump
    this.lastTime = performance.now();
  }

  // pause on tab hidden
  @HostListener('document:visibilitychange')
  onVisibilityChange() {
    if (document.hidden) {
      this.isPaused = true;
    } else {
      this.isPaused = false;
      this.lastTime = performance.now();
    }
  }

  ngOnDestroy(): void {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.slider) {
      this.slider.destroy();
      this.slider = null;
    }
  }
}
