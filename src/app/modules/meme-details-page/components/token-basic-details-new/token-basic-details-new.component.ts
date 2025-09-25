import { Component, Input } from '@angular/core';
import { TokenService } from '../../../../services/token.service';
import { ClipboardService } from 'ngx-clipboard';
import { ToastrService } from 'ngx-toastr';
import { LocalstroageService } from '../../../../services/localstroage.service';
import { CommonModule, formatDate } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ContractService } from '../../../../services/contract.service';
import { environment } from '../../../../../environments/environment';
import { CoinDetails, TokenData, userInfoData } from '../../../interface/token-details';
import { ProfileService } from '../../../services/profile.service';
import { HttpClient } from '@angular/common/http';
import { formatDistanceToNowStrict } from 'date-fns';
import { SharedDataService } from '../../../../services/shared-data.service';
import { NumberSuffixPipe } from '../../../../pipes/number-suffix.pipe';
import { TruncatePipePipe } from '../../../../pipes/truncate-pipe.pipe';
import { DecimalCutPipe } from "../../../../pipes/decimal-cut.pipe";
import { SocketService } from '../../../../services/socket.service';
import { getAddress } from 'viem';
import { NavigationService } from '../../../services/navigation.service';
import { TokenPriceBannerComponent } from "../../../shared/components/token-price-banner/token-price-banner.component";

@Component({
  selector: 'app-token-basic-details-new',
  standalone: true,
  imports: [CommonModule, RouterLink, NumberSuffixPipe, TruncatePipePipe, DecimalCutPipe, TokenPriceBannerComponent],
  templateUrl: './token-basic-details-new.component.html',
  styleUrl: './token-basic-details-new.component.css'
})
export class TokenBasicDetailsNewComponent {
  tokenDetailsLoaded: boolean = false;
  walletAddress: any;
  userDetails: any;
  user:any;
  token:any;
  tokenData: TokenData = {} as TokenData;
  coinDetails: CoinDetails = {} as CoinDetails;  
  userInfoData : userInfoData = {} as userInfoData;
  imageUrl:any;
  formattedInitialPrice: any;
  Price:any;
  isLoading: boolean = true; 
  userAddress: any;
  userInfo:any;
  userName: string = '';    
  coin_creator: string = '';
  completeTokenDetails: any[] = [];
  ethToUsd: number = 0;
  usdPrice: number = 0;
  priceInUSD: number = 0;
  bondingCurve: number = 0;
  listedOnDex: boolean = false;
  pancakeUrl = environment.PANCAKE_URL;
  isVerified: boolean = false;
  constructor(
    private tokenService: TokenService,
    private copyClipboardService: ClipboardService,
    private toastr: ToastrService,
    private localstroageService: LocalstroageService,
    private route: ActivatedRoute,
    private router:Router,
    private contractService:ContractService,
    private http: HttpClient,
    private profileService:ProfileService,
    private sharedDataService: SharedDataService,
    private socketService: SocketService,
    private navigationService: NavigationService
  ) { }

  ngOnInit(): void {
    this.walletAddress = this.localstroageService.getCurrectWalletAddress();
    this.route.paramMap.subscribe(params => {
      this.token = params.get('id')
   
    this.token = getAddress(this.token);
    this.loadTokenDetails();
    this.getTokensFromApi();
    this.getUser();

    this.socketService.connectWithCoinAddress(this.token);
    this.tokenInfo();
    if (this.token) {
      this.sharedDataService.tokenDetails$.subscribe((status: boolean) => {
        if (status) {
          this.loadTokenDetails();
          this.getUser();
        } else {
          this.getTokensFromApi();
        }
      });
      this.listenBuy();
      this.listenSell();
    
    }
     })  

  }
  /**
   * Gets the token details by calling the loadTokenDetails() and getUser() methods or
   * by calling the getTokensFromApi() method if the token details are not already loaded.
   * Also, listen to the buy and sell events.
   */
tokenInfo(){
  if (this.token) {
    this.sharedDataService.tokenDetails$.subscribe((status: boolean) => {
      if (status) {
        this.loadTokenDetails();
        this.getUser();
      } else {
        this.getTokensFromApi();
      }
    });
    this.listenBuy();
    this.listenSell();
  
  }
}
 
  /**
   * Listens for buy events emitted by the socket service.
   * When a buy event is received, the `updateTokenDetails` method is called
   * with the received data to update the token details.
   */
  listenBuy(){
    this.socketService.listenForBuyToken().subscribe((data) => {
      this.updateTokenDetails(data);
    })
  }

/**
 * Listens for sell events emitted by the socket service.
 * When a sell event is received, the `updateTokenDetails` method is called
 * with the received data to update the token details.
 */
  listenSell(){
    this.socketService.listenForSellToken().subscribe((data) => {
      this.updateTokenDetails(data); 
    })
  }


  /**
 * Updates token details and formats the timestamp.
 * @param data - The data received from the socket.
 */
private updateTokenDetails(data: any) {
  this.coinDetails = data.tokenDetails;
  this.bondingCurve = data.bondingCurvePercentage;
  this.listedOnDex = data.tokenDetails.isListedOnDex;

  // Format the createdAt timestamp
  if (this.coinDetails.createdAt) {
    const formatted = formatDistanceToNowStrict(new Date(this.coinDetails.createdAt));
    const [value, unit] = formatted.split(' ');

        if (unit.startsWith('second')) {
          this.coinDetails.timestamp = `${value}s ago`;
        } else if (unit.startsWith('minute')) {
          this.coinDetails.timestamp = `${value}m ago`;
        } else if (unit.startsWith('hour')) {
          this.coinDetails.timestamp = `${value}h ago`;
        } else {
          this.coinDetails.timestamp = `${formatted} ago`;
        }
      } else {
        this.coinDetails.timestamp = '-';
      }  
}

  /**
   * Retrieves the token details from the API and updates the local state.
   * The token details include the token name, description, ticker, social media links, and image CID.
   * It also formats the timestamp of token creation and updates the local state.
   * @param token - The token address to fetch the token details for.
   */
  getTokensFromApi(){
    this.tokenService.getTokenData(this.token).subscribe({
      next: (response) => {
        this.completeTokenDetails = response;
        
        if(response){
          this.coinDetails = response.data.tokenDetails;
          console.log('Response: ', response);
          console.log('Coin Details: ', this.coinDetails);
          this.listedOnDex = response.data.tokenDetails.isListedOnDex;
          this.userInfoData = response?.data?.tokenDetails?.userId;
          this.coin_creator = this.coinDetails?.userId?.walletAddress;
          this.isVerified = this.coinDetails?.isVerified;
          this.http.get<any>(`${environment.USD_PRICE_API}`).subscribe({
            next: (usdResponse) => {
              if (usdResponse?.result?.ethusd) {
                this.ethToUsd = Number(usdResponse.result.ethusd); // USD value for 1 ETH
                this.usdPrice = Number(this.coinDetails.currentPrice) * this.ethToUsd;
              }
            },
          });
          localStorage.setItem('coin_creator', this.coin_creator);

          this.bondingCurve = response.data.getBondingCurveCalculation;

          if ( this.coinDetails.createdAt) { 
            const formatted = formatDistanceToNowStrict(new Date(this.coinDetails.createdAt));
            const [value, unit] = formatted.split(' ');
      
            if (unit.startsWith('second')) {
              this.coinDetails.timestamp = `${value}s ago`;
            } else if (unit.startsWith('minute')) {
              this.coinDetails.timestamp = `${value}m ago`;
            } else if (unit.startsWith('hour')) {
              this.coinDetails.timestamp = `${value}h ago`;
            } else {
              this.coinDetails.timestamp = `${formatted} ago`;
            }
          } else {
            this.coinDetails.timestamp = '-';
          }  
        }
      },
      error:(error)=>{
        console.log(error);
      }
    });
  }

  /**
   * Gets the user details by their wallet address.
   */
  async getUser(){
    this.userAddress = await this.contractService.getUserWaletAddress(this.token);
    this.profileService.getUserDetailsById(this.userAddress).subscribe({
      next:(response)=>{
        this.userInfo = response.data.profile;
      }
    })
  }

/**
 * This function retrieves the token details using the contract service and forms the IPFS URL to fetch additional
 * data. The data includes the token's name, description, ticker, social media links, and image CID. It also constructs
 * the full image URL if the imageCID is present.
 */
  private async loadTokenDetails(): Promise<void> {
    try {
      await Promise.all([this.getToken(), this.getTokenInitialPrice()]);
    } catch (error) {
      console.error("Error loading token details", error);
    }
  }

  /**
 * Fetches the token details using the contract service, constructs an IPFS URL for retrieving
 * additional token metadata, and updates the component with token details including the image URL.
 */
  private async getToken(): Promise<void> {
    try {
      const tokenDetails = await this.contractService.getTokenDetails(this.token as string);
      const tokenInfoUrl = `${environment.IPFS_BASE_URL}${tokenDetails}`;

      const data = await this.http.get<TokenData>(tokenInfoUrl).toPromise();
      console.log('Token Data from  :', data);
      this.tokenData = { ...data, currentPrice: (data as any).currentPrice ?? null };
      if (this.tokenData.timestamp) {
        const formatted = formatDistanceToNowStrict(new Date(this.tokenData.timestamp));
        const [value, unit] = formatted.split(' ');
  
        if (unit.startsWith('second')) {
          this.tokenData.timestamp = `${value}s ago`;
        } else if (unit.startsWith('minute')) {
          this.tokenData.timestamp = `${value}m ago`;
        } else if (unit.startsWith('hour')) {
          this.tokenData.timestamp = `${value}h ago`;
        } else {
          this.tokenData.timestamp = `${formatted} ago`;
        }
      } else {
        this.tokenData.timestamp = '-';
      }

      if (this.tokenData.imageCID) {
        this.imageUrl = `${environment.IPFS_BASE_URL}${this.tokenData.imageCID}`;
        this.isLoading = true;
      }
      this.isLoading = false;
    } catch (error) {
      console.error("Error fetching token data from IPFS", error);
    }
  }

  /**
 * Callback method to be triggered once the token image has successfully loaded.
 */
  onImageLoad(): void {
    this.isLoading = false;
  }

  /**
 * Retrieves the initial price of the token from the contract service.
 * 
 */
  private async getTokenInitialPrice(): Promise<void> {
    try {
      const price = await this.contractService.getTokenInitialPrice();
      this.formattedInitialPrice = Number(price) / 10 ** 18;
      this.http.get<any>(`${environment.USD_PRICE_API}`).subscribe({
        next: (usdResponse) => {
          if (usdResponse?.result?.ethusd) {
            const ethToUsd = Number(usdResponse.result.ethusd);
            this.priceInUSD = this.formattedInitialPrice * ethToUsd;
          }
        },
      });
    } catch (error) {
      console.log("Error fetching token initial price", error);
    }
  }

  /**
 * Copies the provided value to the clipboard and shows a success notification.
 */ 
  copyToClipboard(value: any) {
    this.copyClipboardService.copy(value);
    this.toastr.success('Copied successfully');
  }
  /**
 * Navigates to the profile page of a specified wallet address.
 */
  navigateToProfile(walletAddres:any){
    this.router.navigate(['/profile', walletAddres]);
  }

    goBack(): void {
    this.navigationService.goBack(); // Handles navigation history
  }


/**
 * Opens a new browser tab to view the token on the Binance Smart Chain explorer.
 * Constructs the URL using the BSC base URL and the current token address.
 */

  viewExplore(){
    const url = environment.BSC_URL + this.token;
    window.open(url, '_blank');
  }

  /**
   * Opens a new browser tab to view the token on PancakeSwap.
   * Constructs the URL using the PancakeSwap base URL and the current token address.
   */

    openPancakeSwap() {
    const url = `${this.pancakeUrl.replace('{tokenAddress}', this.token)}`;
    window.open(url, '_blank');
  }
}