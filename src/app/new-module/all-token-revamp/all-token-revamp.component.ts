import { Component, ElementRef, HostListener, OnDestroy, OnInit, signal, ViewChild } from '@angular/core';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { VerifyTokenServiceService } from '../../services/verify-token-service.service';
import { formatDistanceToNowStrict } from 'date-fns';
import { DecimalCutPipe } from '../../pipes/decimal-cut.pipe';
import { debounceTime, distinctUntilChanged, filter, switchMap } from 'rxjs/operators';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';
import { BehaviorSubject, Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { Token } from '../../interfaces/token.interface';
import { SocketService } from '../../services/socket.service';

@Component({
  selector: 'app-all-token-revamp',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, DecimalCutPipe,InfiniteScrollDirective],
  templateUrl: './all-token-revamp.component.html',
  styleUrls: ['./all-token-revamp.component.css']
})
export class AllTokenRevampComponent implements OnInit, OnDestroy {
  searchControl = new FormControl('');
  createdAtControl = new FormControl(false);
  isListedControl = new FormControl(false);
  allTokenList: Token[] = [];
  
  pageSize = 12;
  currentPage = 1;
  hasMoreTokens = true;
  private subscriptions: Subscription = new Subscription();
  protected isSearching$ = new BehaviorSubject<boolean>(false);

  isOpen = false;
  selectedLabel: string = 'All Memecoins';
  @ViewChild('dropdownMenu') dropdownMenu!: ElementRef;
  filterValue = signal<string>('')

 
  constructor(private verifyTokenService: VerifyTokenServiceService, private router: Router, private socketService: SocketService) {}

  options = [
    { value: '', label: 'All Meme coins' },
    { value: 'tradingVolume', label: 'Trending' },
    { value: 'new', label: 'Newest' },
    { value: 'verified', label: 'Verified' },
    { value: 'marketCap', label: 'Market Cap' }
  ];

  ngOnInit(): void {
    this.initializeSearch();
    this.initializeFilters();
    this.filterApi('');
    // this.fetchTokens();
    //  this.socketService.listingTrades().subscribe((data) => {
    //   console.log('Token listing updated');
    //   if(data){
    //     this.handleNewToken(data)
    //   }
    // })
  }

  /**
 * Processes a new token received from the socket and adds it to the token list
 * if it matches the current filter criteria.
 *
 * @param tokenData - The token data received from the socket.
 */
// private handleNewToken(tokenData: any): void {
//   if(!tokenData.buyTokenUserDetails && !tokenData.sellTokenUserDetails){
//     // Check if the token matches the current filters
//     const searchTerm = this.searchControl.value?.toLowerCase() || '';
//     const isListedFilter = this.isListedControl.value;
//     const createdAtFilter = this.createdAtControl.value;
  
//     // Apply search filter
//     if (searchTerm && !tokenData.tokenName?.toLowerCase().includes(searchTerm)) {
//       return; // Skip if the token name doesn't match the search term
//     }
  
//     // Apply isListed filter
//     if (isListedFilter && !tokenData.isListedOnDex) {
//       return; // Skip if the token is not listed and the filter requires listed tokens
//     }
  
//     // Apply createdAt filter (within last 1 hour)
//     if (createdAtFilter) {
//       const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
//       const tokenCreatedAt = new Date(tokenData.createdAt);
//       if (tokenCreatedAt < oneHourAgo) {
//         return; // Skip if the token is older than 1 hour
//       }
//     }
  
//     // Transform the socket data into the Token interface format
//     const newToken: Token = {
//       tokenImage: tokenData.tokenImage || 'default-image.png',
//       userId: {
//         profilePicture: tokenData.userId?.profilePicture || 'default-profile.png',
//         username: tokenData.userId?.username || 'Unknown',
//         walletAddress: tokenData.userId?.walletAddress,
//       },
//       createdAt: tokenData.createdAt,
//       formattedDate: this.formatDate(tokenData.createdAt),
//       tokenName: tokenData.tokenName,
//       description: tokenData.description,
//       marketCap: Number(tokenData.marketCap) || 0,
//       tradingVolume: Number(tokenData.tradingVolume) || 0,
//       isListed: tokenData.isListedOnDex || false,
//       tokenWalletAddress: tokenData.token,
//       isVerified: tokenData.isVerified
//     };
  
//     // Add the new token to the beginning of the list to make it visible
//     this.allTokenList = [newToken, ...this.allTokenList];
  
//     // Optionally, ensure the list doesn't exceed the page size
//     if (this.allTokenList.length > this.pageSize) {
//       this.allTokenList = this.allTokenList.slice(0, this.pageSize);
//     }
  
//     // Trigger change detection if needed (Angular should handle this automatically)
//     this.isSearching$.next(false);
//   }
// }

  /**
   * Initializes the search input field by listening to value changes and
   * automatically fetching tokens based on the search query.
   *
   * The search query is debounced for 300ms and distinctUntilChanged to prevent
   * excessive API calls. The search query is then used to fetch tokens from the
   * server and update the component's state.
   *
   * @private
   */
  private initializeSearch(): void {
    this.subscriptions.add(
      this.searchControl.valueChanges.pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap(searchTerm => {
          this.allTokenList = [];
          this.currentPage = 1;
          this.hasMoreTokens = true;
          this.isSearching$.next(true);
          return this.verifyTokenService.getAllNewTokens({
            search: searchTerm || undefined,
            createdAt: this.createdAtControl.value ? this.getFilterHours() : undefined,
            isListed: this.isListedControl.value ? true : undefined,
            limit: this.pageSize,
            page: this.currentPage
          });
        })
      ).subscribe({
        next: (response) => this.handleTokenResponse(response),
        error: (error) => {
          console.error('Error fetching tokens:', error);
          this.isSearching$.next(false);
        }
      })
    );
  }

  /**
   * Initializes the filter checkboxes by listening to value changes and
   * automatically resetting the token list and fetching tokens based on the
   * new filter settings.
   *
   * When either the 'createdAt' or 'isListed' filters are changed, the current
   * page is reset to 1 and the token list is cleared. The token list is then
   * re-fetched from the API based on the new filter settings.
   *
   * @private
   */
  private initializeFilters(): void {
    this.subscriptions.add(
      this.createdAtControl.valueChanges.subscribe(() => this.resetAndFetchTokens())
    );
    this.subscriptions.add(
      this.isListedControl.valueChanges.subscribe(() => this.resetAndFetchTokens())
    );
  }

  /**
   * Loads more tokens by incrementing the page number and re-fetching tokens
   * from the API. Does nothing if there are no more tokens to load or if a
   * search query is currently being processed.
   */
  seeMoreTokens(): void {
    if (!this.hasMoreTokens || this.isSearching$.value) return;
    this.currentPage++;
    this.fetchTokens();
  }

  /**
   * Fetches tokens from the API based on the current filter settings.
   *
   * @remarks
   * This method is called when the component is initialized and when the
   * filter settings are changed. It fetches tokens from the API and updates
   * the component's state with the new tokens.
   *
   * @internal
   */
  private fetchTokens(): void {
    this.isSearching$.next(true);
    const params = {
      search: this.searchControl.value || undefined,
      createdAt: this.createdAtControl.value ? this.getFilterHours() : undefined,
      isListed: this.isListedControl.value ? true : undefined,
      limit: this.pageSize,
      page: this.currentPage,
      filter: this.filterValue() || ''
    };

    this.subscriptions.add(
      this.verifyTokenService.getAllNewTokens(params).subscribe({
        next: (response) => {
          this.handleTokenResponse(response);
        },
        error: (error) => {
          console.error('Error fetching tokens:', error);
          this.isSearching$.next(false);
        }
      })
    );
  }

  /**
   * Handles the response from the token API by transforming the response into a more
   * usable format and updating the component's state.
   *
   * The method takes the API response and maps it to an array of `Token` objects.
   * It then updates the component's state by adding the new tokens to the existing
   * list of tokens, updating the `hasMoreTokens` property to indicate whether there
   * are more tokens to load, and updating the `currentPage` property to reflect the
   * current page number. Finally, it sets `isSearching$` to `false` to indicate that
   * the search query has finished processing.
   *
   * @param response - The API response.
   */
  private handleTokenResponse(response: any): void {
    console.log("all tokens",response)
    const newTokens = response.data.docs.map((token: any) => ({
      tokenImage: token.tokenImage || 'default-image.png',
      userId: {
        profilePicture: token.userId?.profilePicture || 'default-profile.png',
        username: token.userId?.username || 'Unknown',
        walletAddress: token.userId?.walletAddress
      },
      createdAt: token.createdAt,
      formattedDate: this.formatDate(token.createdAt),
      tokenName: token.tokenName,
      description: token.description,
      marketCap: Number(token.marketCap) || 0,
      tradingVolume: Number(token.tradingVolume) || 0,
      isListed: token.isListed || false,
      tokenWalletAddress: token.token,
      isVerified: token.isVerified
    }));
    this.allTokenList = [...this.allTokenList, ...newTokens];
    this.hasMoreTokens = response.data.hasNextPage;
    this.currentPage = response.data.page;
    this.isSearching$.next(false);
    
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
   * Get the filter hours for tokens created within the last 1 hour.
   * @returns 
   */
  private getFilterHours(): string {
    return '1h'; // Filter tokens created within the last 1 hour
  }
  /**
   * Resets the component's state and fetches tokens from the API.
   *
   * This method is called when the filter settings are changed. It resets the
   * `allTokenList` array, sets `currentPage` to 1, and sets `hasMoreTokens` to
   * `true`. Finally, it calls `fetchTokens()` to fetch tokens from the API.
   */
  private resetAndFetchTokens(): void {
    this.allTokenList = [];
    this.currentPage = 1;
    this.hasMoreTokens = true;
    this.fetchTokens();
  }

  /**
   * Navigates to the profile page for the given wallet address.
   *
   * @param walletAddress - The wallet address to navigate to.
   */
  navigateToProfile(walletAddress: string){
    console.log(walletAddress);
    this.router.navigate(['/profile',walletAddress]);
  }

  /**
   * Navigates to the detail page for the given token wallet address.
   * @param tokenWalletAddress - The wallet address of the token to navigate to.
   */
  navigateToCoinDetail(tokenWalletAddress: string){
    console.log(tokenWalletAddress);
    this.router.navigate(['/token',tokenWalletAddress]);
  }

  /**
   * Clean up the component by unsubscribing from all subscriptions and setting
   * the `isSearching$` observable to `false`.
   *
   * This method is called when the component is destroyed, and is used to
   * ensure that the component does not continue to receive updates after it
   * has been removed from the DOM.
   */
  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.isSearching$.next(false);
  }
  
  /**
   * Clears the current search input value.
   *
   * This method is typically called when the user clicks the clear (×) icon
   * or triggers a reset action, and is used to remove the existing text from
   * the search field so the user can start a new search.
   */
  clearSearch() {
    this.searchControl.setValue('');
  }

  toggleDropdown() {
    this.isOpen = !this.isOpen;
  }

  selectOption(option: any) {
    this.selectedLabel = option.label;
    this.isOpen = false;
    console.log('Selected:', option.value);
    this.filterApi(option.value);
  }

filterApi(value: string) {
  console.log(`Fetching data for filter: ${value}`);

  // Reset tokens when changing filter
  this.allTokenList = [];
  this.currentPage = 1;
  this.hasMoreTokens = true;
  this.filterValue.set(value);
  // Call API with selected filter
  this.isSearching$.next(true);
  const params = {
    filter: value, // 🔥 This goes to API
    search: this.searchControl.value || undefined,
    createdAt: this.createdAtControl.value ? this.getFilterHours() : undefined,
    isListed: this.isListedControl.value ? true : undefined,
    limit: this.pageSize,
    page: this.currentPage
  };

  this.subscriptions.add(
    this.verifyTokenService.getAllNewTokens(params).subscribe({
      next: (response) => {
        this.handleTokenResponse(response);
      },
      error: (error) => {
        console.error('Error fetching tokens:', error);
        this.isSearching$.next(false);
      }
    })
  );
}


  // ✅ Detect click outside
  @HostListener('document:click', ['$event'])
  clickOutside(event: Event) {
    if (
      this.isOpen &&
      this.dropdownMenu &&
      !this.dropdownMenu.nativeElement.contains(event.target)
    ) {
      this.isOpen = false;
    }
  }

  trackByToken(index: number, token: Token) {
    return token.tokenWalletAddress; // unique key
  }
}
