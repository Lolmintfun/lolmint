import { CommonModule , ViewportScroller} from '@angular/common';
import { Component, ElementRef, HostListener, Inject, PLATFORM_ID } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PaginationComponent } from '../../../pagination/pagination.component';
import { TokenService } from '../../../../services/token.service';
import { NavigationEnd, Router, RouterLink, RouterModule } from '@angular/router';
import { LocalstroageService } from '../../../../services/localstroage.service';
import { formatDistanceToNow, formatDistanceToNowStrict } from 'date-fns';
import { FirstSixLettersPipe } from "../../../../pipes/first-six-letters.pipe";
import { NumberSuffixPipe } from '../../../../pipes/number-suffix.pipe';
import { TokenFilter } from '../../../../enums/token-filter';
import { filter } from 'rxjs';
import { SocketService } from '../../../../services/socket.service';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginationComponent, RouterModule, FirstSixLettersPipe, NumberSuffixPipe],
  templateUrl: './users-list.component.html',
  styleUrl: './users-list.component.css'
})
export class UsersListComponent {

  selectedTab = 1;
  currentPage = 1;
  itemsPerPage = 8;
  totalItems = 0; 
  totalPages = 0;
  firstIndex = 0;
  isLoading : boolean =false;
  tabs = [
    { title: 'Following' },
    { title: 'Trend' },
  ];
  isBrowser = false;
  isDropdownOpen: boolean = false;
  isOrderOpen: boolean = false;
  tokens: any[] = [];
  walletAddress: string | null = null;
  userId: string | null = null;
  searchTerm: string = '';
  tokenFilter = TokenFilter;
  selectedSortOptions: string = 'Newest';
  selectedOrderOption: string = 'Des';
  order: boolean = false;
  isCrowned: boolean = false;

  constructor(@Inject(PLATFORM_ID) private platformId: Object, 
  private elementRef: ElementRef,
  private tokenService:TokenService,
  private router:Router,
  private localService:LocalstroageService,
  private viewportScroller: ViewportScroller,
  private socketService: SocketService){}

  ngOnInit(): void {
    this.walletAddress = this.localService.getCurrectWalletAddress();
    this.getAllUser();
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.scrollToTop();
      }
    });

    this.socketService.listingTrades().subscribe((data) => {
      this.updateSocketToken(data);
    })
  
  }
  

  /**
   * Fetches user token data from the API. If the `page` argument is not provided, it defaults to 1.
   * The response is processed as follows:
   *  - The tokens are stored in the component's `tokens` property.
   *  - The total items count is updated with the value from the response.
   *  - The total pages count is updated with the value from the response.
   *  - The `formattedDate` property is added to each token with the human-readable date string.
   *  - The error is logged to the console if the API request fails.
   * @param page The page number to fetch, defaults to 1.
   */
  getAllUser(userId?: string, searchTerm?: string, page: number = 1) {
    this.isLoading = true;
    this.tokenService.getAllUserTokenList(userId, undefined, searchTerm, page, this.itemsPerPage, false).subscribe({
      next: (response: any) => {
        this.tokens = response?.data?.docs || []; // Store tokens in the class property
        this.totalItems = response?.data?.totalDocs; // Update total items based on response
        this.totalPages = response?.data?.totalPages; // Update total pages
        this.isLoading = false;
        this.tokens.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        this.tokens.forEach(token => {
          if (token.isCrowned){
            this.isCrowned = true;
          }
        });

        console.log('Tokens: ', this.tokens);
        this.tokens.forEach(token => {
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
        })
  
      },
      error: (err: any) => {
        this.isLoading = false;
        console.error("Error fetching token data", err);
      }
    });
  }
  
  /**
   * Scrolls the viewport to the top of the page.
   * This is used to reset the scroll position when navigating to a new page.
   */
  scrollToTop() {
    this.viewportScroller.scrollToPosition([0, 0]);
  }

  /**
   * Navigate to the token detail route with the given token as a parameter.
   * @param token The token to navigate to its detail page.
   */
  navigateToToken(token: string) {
    // Navigate to the token detail route with the token passed as a parameter
    this.router.navigate(['/token', token]); // Adjust the route as necessary
  }

  /**
   * Handles page change event.
   * @param newPage The new page number.
   */
  onPageChange(newPage: number): void {
    this.currentPage = newPage;
    this.firstIndex = (newPage - 1) * this.itemsPerPage;
    this.getAllUser(this.userId ?? '',this.searchTerm, this.currentPage); // Fetch new page data
    this.scrollToTop();
  }

/**
* Selects a tab.
 */
selectTab(index: number) {
  this.selectedTab = index;
  
  // If the selected tab is index 0, call getAllUser with the userId
  if (index === 0) {
    this.userId = localStorage.getItem('userId');
    this.currentPage = 1;
    this.getAllUser(this.userId ?? '', this.searchTerm , this.currentPage);
  } else {
    // For other tabs, call getAllUser without the userId
    this.userId = '';
    this.currentPage = 1;
    this.getAllUser(undefined, this.searchTerm, this.currentPage);
  }
}

  /**
   * Toggles the 'isDropdownOpen' state between true and false.
   * When called, it will open the dropdown if it's currently closed,
   * and close it if it's currently open.
   */
  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  toggleOrderDropdown(){
    this.isOrderOpen = !this.isOrderOpen;
  }

  @HostListener('document:click', ['$event'])
clickOutside(event: MouseEvent) {
  const targetElement = event.target as HTMLElement;

  // Check for Sort Dropdown
  const sortButton = this.elementRef.nativeElement.querySelector('.sort-button'); // Add unique class or ID to identify the Sort button
  const sortDropdown = this.elementRef.nativeElement.querySelector('.sort-dropdown'); // Add unique class or ID to identify the Sort dropdown
  
  const clickedInsideSortButton = sortButton ? sortButton.contains(targetElement) : false;
  const clickedInsideSortDropdown = sortDropdown ? sortDropdown.contains(targetElement) : false;

  if (!clickedInsideSortButton && !clickedInsideSortDropdown) {
    this.isDropdownOpen = false; // Close the Sort dropdown
  }

  // Check for Order Dropdown
  const orderButton = this.elementRef.nativeElement.querySelector('.order-button'); // Add unique class or ID to identify the Order button
  const orderDropdown = this.elementRef.nativeElement.querySelector('.order-dropdown'); // Add unique class or ID to identify the Order dropdown

  const clickedInsideOrderButton = orderButton ? orderButton.contains(targetElement) : false;
  const clickedInsideOrderDropdown = orderDropdown ? orderDropdown.contains(targetElement) : false;

  if (!clickedInsideOrderButton && !clickedInsideOrderDropdown) {
    this.isOrderOpen = false; // Close the Order dropdown
  }
}


  onSearch(): void {
    this.getAllUser(this.userId ?? '', this.searchTerm, 1); // Reset to page 1 when searching
  }

  navigateToProfile(walletAddress: string){
    this.router.navigate(['/profile',walletAddress]);
  }
  
  
  /**
   * Navigation to tokens page based on filter
   * @param filter 
   */
  navigationToTokensPage(filter: TokenFilter): void {
    this.isDropdownOpen = false;
    this.isLoading = true;
    if(filter === TokenFilter.NEWEST){
      this.selectedSortOptions = 'Newest';
    } else if(filter === TokenFilter.BONDING_CURVE) {
      this.selectedSortOptions = 'Currently Live';
    } else if(filter === TokenFilter.REPLY){
      this.selectedSortOptions = 'Last Reply';
    } else{
      this.selectedSortOptions = 'Market Cap';
    }

    this.tokenService.getAllUserTokenList(undefined, filter, this.searchTerm, 1, 8, this.order)
      .subscribe(response => {
        this.tokens = response?.data?.docs || [];
        this.totalItems = response?.data?.totalDocs; 
        this.totalPages = response?.data?.totalPages;

        this.tokens.forEach(token => {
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
        this.isLoading = false;

      },error => {
        this.isLoading = false;
      });
    }

    
    /**
     * Navigating to token page based on the filter and order of descending or ascending
     * @param order 
     */
    navigatingToTokenPage(order: boolean) {
      this.isOrderOpen = false;
      this.isLoading = true;
    
      // Keep the current selected filter dynamically
      let filter: TokenFilter;

      if (this.selectedSortOptions === 'Newest') {
        filter = TokenFilter.NEWEST;
      } else if (this.selectedSortOptions === 'Currently Live') {
        filter = TokenFilter.BONDING_CURVE;
      } else if (this.selectedSortOptions === 'Last Reply') {
        filter = TokenFilter.REPLY;
      } else {
        filter = TokenFilter.MARKET_CAPITAL;
      } 
    
      // Update the selectedOrderOption text dynamically
      this.selectedOrderOption = order ? 'Asc' : 'Des';
    
      this.tokenService.getAllUserTokenList(undefined, filter, this.searchTerm, 1, 8, order).subscribe({
        next: (response) => {
          this.tokens = response?.data?.docs || [];
          this.totalItems = response?.data?.totalDocs; 
          this.totalPages = response?.data?.totalPages;

          this.order = order;
    
          this.tokens.forEach(token => {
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
    
          this.isLoading = false;
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Error fetching data:', error);
        }
      });
    }

    
    /**
     * Updates tokens array with the token received from the socket including the animation
     * Coin creation animation will not happen only if the selected sort option is Market captial
     * Trade animation will happen only if the coins in the particular page matches with the trade coin
     * @param data 
     */
    updateSocketToken(data: any) {
      if (data) {

        if (data.buyTokenUserDetails) {
          const tokenAddress = data.buyTokenUserDetails.tokenAddress;

          // Find the index of the token with a matching address
          const index = this.tokens.findIndex(token => token.token === tokenAddress);

          if (index > -1) {
            // Move the matching token to the 0th index
            const [matchingToken] = this.tokens.splice(index, 1);
            this.tokens.unshift(matchingToken);

            matchingToken.isShaking = true;
            setTimeout(() => {
              matchingToken.isShaking = false;
            }, 500);
          }  
        }

        if (data.sellTokenUserDetails) {
          const tokenAddress = data.sellTokenUserDetails.tokenAddress;

          // Find the index of the token with a matching address
          const index = this.tokens.findIndex(token => token.token === tokenAddress);

          if (index > -1) {
            // Move the matching token to the 0th index
            const [matchingToken] = this.tokens.splice(index, 1);
            this.tokens.unshift(matchingToken);

            matchingToken.isShaking = true;
            setTimeout(() => {
              matchingToken.isShaking = false;
            }, 500);
          }

        } else if (!data.buyTokenUserDetails || !data.sellTokenUserDetails && this.selectedSortOptions !== 'Market Cap'){
          const token = data;
      
          // Format the creation time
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
      
          // Insert the new token at the start of the array and shift others
          this.tokens.unshift(token);

          // Add the shaking animation
          token.isShaking = true;
          setTimeout(() => {
            token.isShaking = false;
          }, 500);
      
          // Ensure the array does not grow beyond 8 elements
          if (this.tokens.length > 8) {
            this.tokens.pop();
          }
        }
      }
      
    }    
    

}
