import { CommonModule, formatDate } from '@angular/common';
import { ChangeDetectorRef, Component, OnChanges, OnDestroy, OnInit, signal, SimpleChanges } from '@angular/core';
import { TokenService } from '../../../../services/token.service';
import { ActivatedRoute, Router } from '@angular/router';
import { SocketService } from '../../../../services/socket.service';
import { TruncatePipePipe } from '../../../../pipes/truncate-pipe.pipe';
import { NumberSuffixPipe } from '../../../../pipes/number-suffix.pipe';
import { environment } from '../../../../../environments/environment';
import { DecimalCutPipe } from "../../../../pipes/decimal-cut.pipe";
import { getAddress } from 'viem';
import { CustomdateformatPipe } from "../../../../pipes/customdateformat.pipe";
import { FormsModule } from '@angular/forms';
import { InputvalidationService } from '../../../services/inputvalidation.service';
import { WalletService } from '../../../../services/wallet.service';

@Component({
  selector: 'app-trades-revamp',
  standalone: true,
  imports: [CommonModule, TruncatePipePipe, NumberSuffixPipe, DecimalCutPipe, CustomdateformatPipe, FormsModule],
  templateUrl: './trades-revamp.component.html',
  styleUrl: './trades-revamp.component.css'
})
export class TradesRevampComponent implements OnInit, OnDestroy{

  token_address: string = '';
  trades: any[] = [];
  tokenTicker: string = '';
  currentNetwork: string = '';
  userDetails: any[] = [];
  completeTokenDetails: any[] = [];
  transactionHashURL: string = environment.TRANSACTION_HASH_URL;
  isSwitchFormat: boolean = false;
  walletAddress: string = '';
  followers: boolean = false;
  userId: string = '';
  size: string = '';
  sizeChecked: boolean = false;
  isWalletConnected: boolean = false;
  symbol = environment.SYMBOL;

  constructor(private tokenService: TokenService, private route: ActivatedRoute, private socketService: SocketService, private router: Router, private cdr: ChangeDetectorRef,
    protected inputValidationService: InputvalidationService, private walletService: WalletService
  ){}

  ngOnInit(): void {

    const wallet_address = localStorage.getItem('walletAddress');

    if(wallet_address){
      this.walletAddress = wallet_address;
      this.isWalletConnected = true;
    }else{
      this.isWalletConnected = false;
    }

    const user_id  = localStorage.getItem('userId');

    if(user_id){
      this.userId = user_id;
    }
    this.watchCurrentNetwork();

    this.route.paramMap.subscribe(params => {
      this.token_address = params.get('id') || '';
    
    this.token_address = getAddress(this.token_address);
    this.socketService.connectWithCoinAddress(this.token_address);

    if(this.token_address){
      this.applyFilter();

      this.socketService.listenForBuyToken().subscribe((data) => {
        if(data.buyTokenUserDetails){
          this.trades.splice(0, 0, data.buyTokenUserDetails);
        }else if(data.sellTokenUserDetails){
          this.trades.splice(0, 0, data.sellTokenUserDetails);
        }
        this.cdr.detectChanges();
        console.log('Token Bought: ', data.buyTokenUserDetails, 'and', data.sellTokenUserDetails);
      });
  
      // Both buy and sell token events are same
      // this.socketService.listenForSellToken().subscribe((data) => {
      //   this.trades.splice(0, 0, data.sellTokenUserDetails);
      //   console.log('Token Sold: ', data.sellTokenUserDetails);
      // });
    } 
      this.walletService.account$.subscribe((account) => {
        this.walletAddress = account?.address || '';
        if(this.walletAddress){
          this.isWalletConnected = true;
        }else{
          this.isWalletConnected = false;
          this.followers = false;
        }
      });
    });
  }

  /**
   * Retrieves the token data from the API and updates the local state.
   * The token details include the token ticker, trade history, and user details.
   * It also formats the timestamp of token creation and updates the local state.
   * @param token - The token address to fetch the token data for.
   */
  loadTrades(){
    this.tokenService.getTokenData(this.token_address).subscribe({
      next: (response: any) => {
        if(this.token_address === response.data.tokenDetails.token){
          this.completeTokenDetails = response;
          console.log('Response: ', response);

        if(response){
          this.tokenTicker = response.data.tokenDetails.tokenTicker;
          this.trades = response?.data?.tradeHistoryDetails;
          this.userDetails = response.data.tradeHistoryDetails[0].userId;
        }
        }
      }
    })
  }

  
  /**
   * Applys filter to the trades table.
   * Fetches data from the API
   */
  applyFilter() {
    this.tokenService.getToken(this.token_address, this.userId, this.followers, this.size).subscribe({
      next: (response) => {
        this.trades = response.data.tradeHistoryDetails;
        this.tokenTicker = response.data.tokenDetails.tokenTicker;
        this.userDetails = response.data.tradeHistoryDetails[0]?.userId;
      }
    });
  }

  
  /**
   * Sizes filter used to check if the size filter is checked or not.
   */
  sizeFilter(){
    this.sizeChecked = !this.sizeChecked;

    if(!this.sizeChecked){
      this.size = '';
    }
    this.applyFilter();
  }

  /**
   * Toggles the format of the date string in the trades table.
   * The date string is either displayed in a relative format (e.g. "1 hour ago") or an absolute format (e.g. "2022-12-04 14:30:00").
   */
  switchFormat(){
    this.isSwitchFormat = !this.isSwitchFormat;
  }

/**
 * Monitors the current network and updates the `currentNetwork` property based on the detected chain.
 * Logs the initialization and callback invocation for debugging purposes.
 * If connected to the 'Polygon' chain, sets `currentNetwork` to 'POLY'.
 * If connected to the 'Holesky' chain, sets `currentNetwork` to 'ETH'.
 * For unsupported networks, sets `currentNetwork` to 'Network Unsupported'.
 * If no network is detected, sets `currentNetwork` to 'No Network Detected'.
 */
  private watchCurrentNetwork(): void {
    console.log('Initializing watchNetwork...'); // Log before calling the method
  
    // watchNetwork((network) => {
    //   console.log('watchNetwork callback invoked'); // Log to check if the callback is reached
    //   if (network.chain) {
    //     if (network.chain.name === 'Polygon') {
    //       this.currentNetwork = 'POLY';
    //       console.log('Connected to network:', network.chain.name);
    //       this.isWalletConnected = true;
    //       this.cdr.detectChanges();
    //     } else if (network.chain.name === 'Holesky') {
    //       this.currentNetwork = 'ETH';
    //       console.log('Connected to network:', network.chain.name);
    //       this.isWalletConnected = true;
    //       this.cdr.detectChanges();
    //     } else if (network.chain.name === 'bscTestnet') {
    //       this.currentNetwork = 'bscTestnet';
    //       console.log('Connected to network:', network.chain.name);
    //       this.isWalletConnected = true;
    //       this.cdr.detectChanges();
    //     } 
    //     else {
    //       this.currentNetwork = 'Network Unsupported';
    //       console.log('Network Unsupported');
    //     }
    //   } else {
    //     this.currentNetwork = 'No Network Detected';
    //     console.log('No network detected');
    //   }
    // });
  }

  navigateToProfile(wallet: string){
    this.router.navigate(['/profile', wallet]);
  }

  /**
   * Unsubscribes from the socket service to prevent memory leaks.
   */
  ngOnDestroy(): void {
    this.socketService.disconnect();
  }
  
  
}

