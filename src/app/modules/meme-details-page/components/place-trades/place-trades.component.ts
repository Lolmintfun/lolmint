import { CommonModule, formatDate } from '@angular/common';
import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CoinDetails, TokenData } from '../../../interface/token-details';
import { environment } from '../../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { ContractService } from '../../../../services/contract.service';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { ContractFunctionExecutionError } from 'viem';
import { AuthService } from '../../../../auth/service/auth.service';
import { TokenService } from '../../../../services/token.service';
import { SocketService } from '../../../../services/socket.service';
import { DecimalCutPipe } from '../../../../pipes/decimal-cut.pipe';
import { NumberSuffixPipe } from '../../../../pipes/number-suffix.pipe';
import { getBalance } from '@wagmi/core';
import { wagmiConfig } from '../../../../config/wagmi.config';
import { waitForTransactionReceipt } from '@wagmi/core';
import { LocalstroageService } from '../../../../services/localstroage.service';
import { NumberCommaSeparatorPipe } from '../../../../pipes/number-comma-separator.pipe';
import { WalletService } from '../../../../services/wallet.service';




@Component({
  selector: 'app-place-trades',
  standalone: true,
  imports: [CommonModule , FormsModule, DecimalCutPipe, NumberSuffixPipe,NumberCommaSeparatorPipe],
  templateUrl: './place-trades.component.html',
  styleUrl: './place-trades.component.css'
})
export class PlaceTradesComponent implements OnInit, OnDestroy {

  selectedTab2 = 0;
  token: string = '';
  imageUrl!:string;
  tokenData: TokenData = {} as TokenData;
  isLoading : boolean = true;
  inputValue!: number; 
  purchasedAmountInMatic: any; 
  amountToSellInMatic:any;
  walletAddress:any;
  totalAmount: number = 0;
  errorMessage: string = ''; 
  isProcessing = signal(false); 
  tabs2 = [
    { title: 'Buy' },
    { title: 'Sell' },
  ];
  tokenBasePrice:any;
  tokenBuyAmount: any;
  tokenSellAmount!: any;
  totalSellAmount!: any;
  tokenBuyPolAmount!: any;
  txHash: string = '';
  tokenAmount:any;
  balanceOf: any;
  buttonValues = [1, 5, 10];
  isChangeTicker : boolean = false;
  nativeValue: any;
  bondingCurve: number = 0;
  completeTokenDetails: any[] = [];
  multiplier = 10 ** 18;
  coinDetails: CoinDetails = {} as CoinDetails;  
  listedOnDex: boolean = false;
  marketCap: number = 0;
  marketCapMax: number =  environment.MARKET_CAP_MAX;
  crowned: boolean = false;
  crownedTime: string = '';
  available_token: number = 0;
  balance_token: number = 0;
  symbol: string = environment.SYMBOL ;
  decimal: number = 0;
  tokenBalance: string | any = '';
  formattedBalance: string = '';
  displaybuyValue: string = '';
  isBondingCurveLoaded: boolean = false;
  totalBNB: number = 0;
  totalBNBinUSDT: number = 0;
  tokenMaximumSupply: number = 0;
  

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private contractService: ContractService,
    private toastr:ToastrService,
    private authService: AuthService,
    private tokenService: TokenService ,
    private socketService: SocketService,
    private localStorageService: LocalstroageService,
    private walletService: WalletService
  ){}

   async ngOnInit() {
  this.route.paramMap.subscribe(async (params) => {
    this.token = params.get('id') as string;
    if (!this.token) {
      this.toastr.error('Token ID is missing in route');
      return;
    }

    this.socketService.connectWithCoinAddress(this.token);
    this.authService.walletAddress$.subscribe(async (address) => {
    this.walletAddress = address;
    await this.getDecimals(); // required before token balance

    if (this.walletAddress) {
      await this.fetchWalletBalance(this.walletAddress);
      await this.getTokenBalance();
    }
  });

    try {
      this.isLoading = true;

      // Parallel non-dependent async calls
      await Promise.all([
        this.getTokensFromApi(),
        this.getTokenDetails(),
        this.getTokenPrice(this.token),
        this.getAvailableToken()
      ]);

      // Must be done after route/token load
      await this.getToken();

      

      console.log('Wallet Address:', this.walletAddress);

      // Setup socket listeners
      this.setupSocketListeners();

    } catch (error) {
      console.error('Initialization error:', error);
      this.toastr.error('Failed to initialize token data');
    } finally {
      this.isLoading = false;
    }

    await this.walletAddressConnect();
  });
  this.getMaximumSupply();
  this.walletAddress = localStorage.getItem('walletAddress');
      console.log('Wallet Address from localStorage:', this.walletAddress);
      if (this.walletAddress) {
        await this.getTokenBalance();
      }

       this.walletService.account$.subscribe(async (account) => {
        console.log('Wallet account:', account);
        if(account?.address != undefined){
          console.log('Wallet address:', account?.address);
        this.walletAddress = account?.address || '';
        if( this.walletAddress) {
          console.log('Connected wallet address: disconnect', this.walletAddress);
          await this.fetchWalletBalance(this.walletAddress);
          await this.getTokenBalance();
        }
        }else{
          console.log('No wallet account found');
          await this.fetchWalletBalance(this.walletAddress);
          await this.getTokenBalance();
        }
       
       })
}

/**
 * Sets up socket listeners for buy and sell events.
 */
private setupSocketListeners() {
  this.socketService.listenForBuyToken().subscribe((data) => {
    this.getTokenPrice(this.token);
    this.bondingCurve = data.tokenDetails.bondingCurvePercentage;
    this.listedOnDex = data.tokenDetails.isListedOnDex;
    this.marketCap = data.tokenDetails.marketCap;
    this.crowned = data.tokenDetails.isCrowned;
    this.crownedTime = data.tokenDetails.isCrownedUpdatedTime;
    this.totalBNB = data.tokenDetails.totalBNB;
    this.totalBNBinUSDT = data.tokenDetails.totalBNBinUSDT;
    this.isBondingCurveLoaded = true;
    console.log('Buy event from socket:', data);
    this.getAvailableToken(); 
  });

  this.socketService.listenForSellToken().subscribe((data) => {
    this.getTokenPrice(this.token);
    this.bondingCurve = data.tokenDetails.bondingCurvePercentage;
    this.listedOnDex = data.tokenDetails.isListedOnDex;
    this.marketCap = data.tokenDetails.marketCap;
    this.crowned = data.tokenDetails.isCrowned;
    this.totalBNB = data.tokenDetails.totalBNB;
    this.totalBNBinUSDT = data.tokenDetails.totalBNBinUSDT;
    this.isBondingCurveLoaded = true;
     this.getAvailableToken();
    this.crownedTime = this.formatCrownedTime(data.tokenDetails.isCrownedUpdatedTime);
    console.log('Sell event from socket:', data);
  });
}

/**
 * Gets token decimals
 */

  async getDecimals() {
    const decimals = await this.contractService.getDecimals(this.token);
    this.decimal = Number(decimals);
  }

  /**
   * Gets token balance
   */
  async getTokenBalance() {
  try {
    if (this.walletAddress) {
      console.log('Fetching token balance for address:', this.walletAddress);
       await this.getDecimals();
      const balance: any = await this.contractService.getTokenBalance(this.token, this.walletAddress);

      // Convert balance to BigInt and then to readable token units
      const rawBalance = BigInt(balance);
      console.log('Raw balance:', rawBalance.toString());
      const divisor = BigInt(10) ** BigInt(this.decimal);
      console.log('Divisor:', divisor.toString());
      console.log('Raw balance:', rawBalance.toString());
      this.tokenBalance = rawBalance / divisor; // This is a BigInt
      console.log('Token balance (BigInt):', this.tokenBalance.toString());

      // Convert BigInt to number for formatting (safe if not huge)
      const displayBalance = Number(this.tokenBalance);

      // Format for UI
      this.formattedBalance = this.formatBalance(displayBalance);

      console.log('Token balance (raw):', rawBalance.toString());
      console.log('Token balance (formatted):', this.formattedBalance);
    }else{
      this.tokenBalance = '0';
      this.formattedBalance = '0';
    }
  } catch (error) {
    console.error('Failed to load balance:', error);
  }
}


  /**
   * Formats balance 
   * @param balance
   */ 
  private formatBalance(balance: number): string {
    if (balance >= 1_000_000) {
      return `${(balance / 1_000_000).toFixed(2)}M`;
    } else {
      return balance.toLocaleString('en-IN');
    }
  }


   /**
    * Formats crowned time
    * @param dateString 
    * @returns crowned time 
    */
   formatCrownedTime(dateString: string): string {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Invalid Date'; // Fallback for invalid dates
    }
    return formatDate(date, 'MMM d, y, hh:mm:ss a', 'en-US');
  }

  /**
   * Gets the available balance of the token by subtracting the total supply from the funding supply
   */
  async getAvailableToken() {

    const funding_supply = await this.contractService.getFundingSupply(this.token);

    const total_supply = await this.contractService.getTotalSupply(this.token);

    // Calculate the available balance by subtracting the total supply from the funding supply
    // and then dividing by 10^18 to get the balance in the correct decimal places
    this.available_token = (Number(funding_supply) - Number(total_supply)) / 10**18;
  }

/**
 * Updates the currently selected tab index.
 * @param index - The index of the tab to be selected.
 */
  async selectTab2(index: number) {
    this.selectedTab2 = index;
    if (index === 0) {
      this.purchasedAmountInMatic = ''; 
      this.tokenBuyAmount = '';
      this.errorMessage = '';
    }else{
      this.amountToSellInMatic = '';
      this.tokenSellAmount = '';
      this.errorMessage = '';
    }
  }

  /**
   * Handles the transaction confirmation and waits for the transaction receipt.
   * @param txHash - The transaction hash to wait for.
   */
  async getWalletInfo(){
    this.walletAddress = this.localStorageService.getData('walletAddress');
    if (this.walletAddress) {
      await this.fetchWalletBalance(this.walletAddress);
      await this.getTokenBalance();
    }
  }

  
  /**
   * Gets progress percentage based on the bonding curve
   */
  get progressPercentage(): string {
    return `${(this.bondingCurve / 100) * 100}%`;
  }

  
  /**
   * Gets king of hill percentage based on the market capital
   * if the market capital is less than 30000 then the calculation will takes place
   * if the market capital is greater than 30000 then the percentage will be 100%
   */
  get kingOfHillPercentage(): string {
    if (!this.marketCap || this.marketCap <= 0) {
      return '0%';
    }
    if (this.marketCap >= this.marketCapMax) {
      return '100%';
    }
    return `${(this.marketCap / this.marketCapMax) * 100}%`;
  }  
  
  
  /**
 * Gets token details and storing for bonding curve based on the token address
 */
getTokenDetails(){
  this.tokenService.getTokenData(this.token).subscribe((response) => {

    if(this.token === response?.data?.tokenDetails?.token){
      this.completeTokenDetails = response;
      if (response){
        console.log('Token data fetched: vonding curveeeee', response);
        this.bondingCurve = response.data.tokenDetails.bondingCurvePercentage;
        this.listedOnDex = response.data.tokenDetails.isListedOnDex;
        this.marketCap = response.data.tokenDetails.marketCap;
        this.totalBNB = response.data.tokenDetails.totalBNB;
        this.totalBNBinUSDT = response.data.tokenDetails.totalBNBinUSDT;
        this.crowned = response.data.tokenDetails.isCrowned;
        this.isBondingCurveLoaded = true;
        this.crownedTime = this.formatCrownedTime(response.data.tokenDetails.isCrownedUpdatedTime);
      }
    }
  })
}

/**
 * Retrieves token details from the API and updates the component's state.
 * Subscribes to the token data service to fetch the token details using the provided token address.
 * On a successful response, updates the `completeTokenDetails` and `coinDetails` properties and sets `isLoading` to false.
 * Logs the token's basic details and the token data response.
 * In case of an error, logs the error to the console.
 */
  getTokensFromApi(){
    this.tokenService.getTokenData(this.token).subscribe({
      next: (response) => {
        this.completeTokenDetails = response;
        
        if(response){
          console.log("coin response",response)
          this.coinDetails = response.data.tokenDetails;
          console.log("response come",this.coinDetails )
          this.isLoading = false;
          this.listedOnDex = response.data.tokenDetails.isListedOnDex;
          this.totalBNB = response.data.tokenDetails.totalBNB;
          this.totalBNBinUSDT = response.data.tokenDetails.totalBNBinUSDT;
          this.bondingCurve = response.data.tokenDetails.bondingCurvePercentage;
           this.marketCap = response.data.tokenDetails.marketCap;
          this.crowned = response.data.tokenDetails.isCrowned;
          this.crownedTime = this.formatCrownedTime(response.data.tokenDetails.isCrownedUpdatedTime);
          this.isBondingCurveLoaded = true;
        }
      },
      error:(error)=>{
        this.isLoading = false;
        console.log(error);
      }
    });
  }

/**
 * Connects to the user's wallet and retrieves the wallet balance.
 *
 * This function first checks if there is an existing wallet address
 * (`this.walletAddress`). If so, it immediately fetches the balance
 * for that address. Then, it subscribes to `walletAddress$` from
 * `authService`, which monitors changes to the wallet address.
 *
 */
async walletAddressConnect(){
  if (this.walletAddress) {
    await this.fetchWalletBalance(this.walletAddress);
  }
  this.authService.walletAddress$.subscribe(async (address) => {
    this.walletAddress = address;
    if (this.walletAddress) {
      await this.fetchWalletBalance(this.walletAddress);
      await this.getTokenBalance();
    }
  });
}
   
/**
 * Retrieves the current price of the token from the contract service.
 * @param tokenAddress The address of the token for which to fetch the current price.
 */
  async getTokenPrice(tokenAddress:any){
    this.tokenBasePrice = await this.contractService.getTokenPrice(tokenAddress);
  }

/**
 * Callback method to be triggered once the token image has successfully loaded.
 */
  onImageLoad(): void {
   this.isLoading = false;
  }

/**
 * Fetches the token data from IPFS and updates the tokenData property.
 * @returns A Promise that resolves to void.
 */    
  private async getToken(): Promise<void> {
    try {
      const tokenDetails = await this.contractService.getTokenDetails(this.token as string);
      const tokenInfoUrl = `${environment.IPFS_BASE_URL}${tokenDetails}`;

      const data = await this.http.get<TokenData>(tokenInfoUrl).toPromise();
      this.tokenData = { 
        ...data, 
        currentPrice: (data as any).currentPrice !== undefined ? (data as any).currentPrice : null 
      } as TokenData;
      if (this.tokenData.imageCID) {
        this.imageUrl = `${environment.IPFS_BASE_URL}${this.tokenData.imageCID}`;
        this.isLoading = false;
      }
    } catch (error) {
      console.error("Error fetching token data from IPFS", error);
    }
  }

  /**
   * Sets the value for buying tokens and calculates the corresponding token buy amount.
   * The calculated token buy amount is updated in the format of 'POL'.
   * @param value The value to set for buying tokens.
   */
    setValue(value: number) {
      this.purchasedAmountInMatic = value; 
      this.setBuyValue(this.purchasedAmountInMatic);
    }


  /**
   * Listens to the changes in the input model and determines which token to use for calculation.
   * If `isChangeTicker` is true, it calls the function related to the tokenData.ticker.
   * If `isChangeTicker` is false, it calls the function related to POL.
   * @param event The input event data.
   */
    onModelChange(event: any) {
      if (this.isChangeTicker) {
        this.setPolValue(event);
      } else {
        this.setBuyValue(event);
      }
    }

  /**
   * Sets the value for selling tokens and calculates the corresponding token sell amount.
   * The calculated token sell amount is updated in the format of the token's ticker.
   * @param value The value to set for selling tokens.
   */
    setPolValue(value: number) {
      if (value < 0) {
        this.purchasedAmountInMatic = 0; // Reset to 0 if negative
        this.errorMessage = 'Only positive numbers are allowed';
      } else {
        this.errorMessage = '';
      }
      const baseValue = Number(this.tokenBasePrice) / Math.pow(10, 18);
      console.log("base value for sell", baseValue);
      this.tokenBuyPolAmount = value * baseValue;
    }

  /**
   * Resets the input values to their initial state, including the buy value, token buy amount,
   * token sell amount, error message, and sell value. Also sets the isProcessing signal to false.
   */
  resetInput() {
    this.purchasedAmountInMatic = '';       
    this.tokenBuyAmount = '';   
    this.amountToSellInMatic = '';
    this.tokenSellAmount = '';  
    this.tokenBuyPolAmount = '';   
    this.errorMessage = '';  
    this.isProcessing.set(false);
  }
  
 /**
  * Sets the value for selling tokens and updates the token sell amount.
  * @param value The value to set for selling tokens.
  */
  setSellToken(value: number) {
    this.amountToSellInMatic = value;
    this.setSellValue(this.amountToSellInMatic); 
  }

  /**
   * Switches the token ticker between POL and the token's ticker.
   * The isChangeTicker property is used to determine which ticker to display.
   */
  switchTokens() {
    this.isChangeTicker = !this.isChangeTicker;
    this.purchasedAmountInMatic = '';   
    this.tokenBuyPolAmount = '';
    this.tokenBuyAmount = '';
    this.errorMessage = '';
  }

  /**
   * Resets the input values for selling tokens to their initial state, including the token sell amount,
   * sell value, and the isProcessing signal.
   */
  resetSellInput(){
    this.purchasedAmountInMatic = '';   
    this.tokenBuyAmount = '';
    this.tokenSellAmount = '';   
    this.amountToSellInMatic = '';      
    this.isProcessing.set(false);
  }

  /**
   * Calculates the token buy amount based on the given value and the token's base price.
   * Updates the tokenBuyAmount property with the calculated value.
   * @param value The value to calculate the token buy amount from.
   */
  setBuyValue(value: number) {
    if (value < 0) {
      this.purchasedAmountInMatic = 0; // Reset to 0 if negative
      this.errorMessage = 'Only positive numbers are allowed';
    } else {
      this.errorMessage = '';
    }
    const baseValue = Number(this.tokenBasePrice) / Math.pow(10, 18);
    console.log("base value for buy", baseValue);
    const oneMatic = 1/baseValue;
    this.tokenBuyAmount = (value !== 0 && value) ? value * oneMatic : '';
  }
  
  /**
   * Fetches the wallet balance for the given address and updates the balanceOf property.
   * Logs the formatted balance to the console.
   * 
   * @param address The wallet address for which to fetch the balance.
   * @returns A Promise that resolves to the balance object containing the formatted balance in ETH or the primary currency.
   * Logs an error message if the balance fetch operation fails.
   */
   async fetchWalletBalance(address: any): Promise<bigint | null> {
    try {
      if(!address){
      this.balanceOf = '0';
      return null; // Return null if address is not provided
      } 
        
      console.log('Fetching balance for address:', address);
      const balance = await getBalance(wagmiConfig, {
        address: address,
        chainId: environment.CHAINS_ID as any,
      });
      this.balanceOf = balance; // balance.value is of type bigint
      console.log('Balance fetched:', this.balanceOf);
       this.balanceOf = parseFloat(this.balanceOf.formatted);
       console.log('Available Balance:',  this.balanceOf);
      return  this.balanceOf; // parseFloat(this.balanceOf.formatted);
    } catch (error) {
      console.error('Error fetching balance:', error);
      return null;
    }
  }

  /**
 * Determines whether the Buy button should be disabled.
 * @returns {boolean} - `true` if the button should be disabled, `false` otherwise.
 */
    shouldDisableBuyButton(): boolean {
      return !this.purchasedAmountInMatic || this.purchasedAmountInMatic === 0 || this.isProcessing() || this.listedOnDex;
    }

  /**
  * Determines whether the Buy button should be disabled.
  * @returns {boolean} - `true` if the button should be disabled, `false` otherwise.
  */
    shouldDisableSellButton(): boolean {
      return !this.amountToSellInMatic || this.amountToSellInMatic === 0 || this.isProcessing() || this.listedOnDex;
    }

  /**
   * Called when the user clicks the "Place trade" button for a buy.
   * It checks if the user has a connected wallet and if the input value is valid.
   * It then calls the contract service to execute the buy and displays a success or error message accordingly.
   */
  async onBuyButtonClick() {
    try {
        if (this.isProcessing()) return;
        this.isProcessing.set(true);
        this.walletAddress = this.localStorageService.getData('walletAddress');
        if (!this.walletAddress) {
            this.toastr.error("Please connect your wallet");
            this.isProcessing.set(false);
            return;
        }
        await this.getTokenPrice(this.token);
        await this.fetchWalletBalance(this.walletAddress)
        const purchase = this.isChangeTicker ? this.tokenBuyPolAmount : this.purchasedAmountInMatic;
        console.log('Purchase amount: ', purchase);
        const availableBalance = parseFloat(this.balanceOf.formatted);
        console.log('Available balance: ', availableBalance);
        if (purchase > this.balanceOf) {
            this.toastr.error("Insufficient Balance");
            this.isProcessing.set(false);
            return;
        }
        this.tokenAmount = BigInt(this.isChangeTicker ?  this.purchasedAmountInMatic * this.multiplier : this.tokenBuyAmount * this.multiplier).toString();
        const token_amount = this.tokenAmount / 10 ** this.decimal;
        if (token_amount > this.tokenMaximumSupply * 0.02) {
          this.toastr.error('Purchase limit exceeded: You can only hold up to 2% of the total token supply per account.');
          this.isProcessing.set(false);
          return;
        }
        const rawBuyValue = await this.contractService.getNativePrice(this.token, this.tokenAmount) as any;
        console.log('raw value: ', rawBuyValue);
        const buyValue = (BigInt(rawBuyValue) / BigInt(this.multiplier)).toString() + '.' + 
        (BigInt(rawBuyValue) % BigInt(this.multiplier)).toString().padStart(18, '0');
        const buyToken = await this.contractService.buyToken(this.token, this.tokenAmount, buyValue, false);
        console.log('buy token: ', buyToken);

        const token = await this.handleTransactionConfirmation(buyToken);
       console.log('Token address after buy:', token);
        if (!token) {
          this.isProcessing.set(false);
          // this.toastr.error('Transaction failed.');
          return;
        }
        const etherscanUrl = environment.TRANSACTION_HASH_URL+ `${buyToken}`;
        this.toastr.success(
            `<a href="${etherscanUrl}" target="_blank" style="font-weight: bold; color: white; text-decoration: underline; hover: underline">Click here</a>`,
            "Buy transaction successful", {
                enableHtml: true,
                timeOut: 5000  // Set timeout to 5 seconds
            }
        );
        this.resetInput();
        this.isProcessing.set(false);
        this.getTokenPrice(this.token);
         await this.getWalletInfo();
        await this.fetchWalletBalance(this.walletAddress);
        } catch (error: any) {
        this.isProcessing.set(false);
        console.error("Error details:", error);

        // Handle referral error
        if (error.message && error.message.includes('Referral code not found')) {
         console.error("Referral code not found:", error.message);
          return;
        }

        this.handleError(error);

        if (
          error instanceof ContractFunctionExecutionError &&
          error.cause &&
          typeof error.cause.message === 'string'
        ) {
          console.error("Contract function execution error:", error.cause.message);
        } else {
          console.error("Unexpected error structure or details unavailable.");
        }
      }
  }

  
/**
 * Sets the sell value and calculates the corresponding token sell amount.
 * The calculated token sell amount is updated in the format of 'POL'.
 * 
 * @param value The value to set for selling tokens.
 */

  
  setSellValue(value: number){
    this.amountToSellInMatic = value; 
    this.setSellTokenValue(this.amountToSellInMatic);
  }


  /**
   * Calculates the token sell amount based on the given value and the token's base price.
   * The calculated token sell amount is updated in the format of 'POL'.
   * @param value The value to calculate the token sell amount from.
   */
  setSellTokenValue(value: number) {
    if (value < 0) {
      this.amountToSellInMatic = 0;
      this.errorMessage = 'Only positive numbers are allowed';
      return;
    }

    this.errorMessage = '';

    const baseValue = Number(this.tokenBasePrice) / Math.pow(10, 18);

    // Get full-precision string for display only
    const fullPrecision = baseValue.toFixed(40).replace(/\.?0+$/, '');
    console.log("base value for sell:", fullPrecision);

    // Use the original baseValue (number) for calculation
    const result = value * baseValue;

    // Convert result to full decimal string (no e-notation)
    const tokenSellAmountStr = result.toFixed(18).replace(/\.?0+$/, '');
    console.log("token sell amount:", tokenSellAmountStr);

    this.tokenSellAmount = tokenSellAmountStr; // Store as string if needed for display
  }

  /**
   * Waits for the given transaction to be confirmed and updates the component state accordingly.
   * @param hash The transaction hash
   * @throws {Error} If the transaction hash is invalid
   * @throws {Error} If the transaction fails to confirm
   * @returns The token address if the transaction is successful, undefined otherwise
   */

async handleTransactionConfirmation(hash: `0x${string}`): Promise<string | undefined> {
  try {
    // Validate the hash format
    if (!hash.startsWith('0x') || hash.length !== 66) {
      throw new Error('Invalid transaction hash format');
    }
    const receipt = await waitForTransactionReceipt(wagmiConfig, {
      hash,
      chainId: environment.CHAINS_ID as any,
      confirmations: 1,
    });


    if (receipt.status === 'success') {
      this.txHash = hash;
      this.token = receipt.logs?.[0]?.address;
      return this.token;
    } else {
      this.isProcessing.set(false);
      this.toastr.error('Transaction failed.');
      return undefined;
    }
  } catch (error: any) {
    this.isProcessing.set(false);
    console.error('Full error object:', error);

    let reason =
      error?.reason ||
      error?.error?.reason ||
      error?.error?.message ||
      error?.data?.message ||
      error?.message ||
      'Transaction failed';

    this.toastr.error(reason);
    return undefined;
  }

}


  handleError(error: any) {
    this.isProcessing.set(false);
        if (error.code == 4001) {
      this.toastr.error('User rejected');
    } else {
      const errorMessage = error.shortMessage || 'An error occurred';
      this.toastr.error(errorMessage);
      console.log('Error while buying token:', error);
    }
  }
/**
 * Handles the sell button click event, initiating the token sell transaction process.
 * Checks if the wallet is connected and if the user has sufficient balance before proceeding.
 * Calculates the total amount of tokens to sell, sends the sell transaction, and provides
 * feedback to the user on the transaction status.
 * 
 * Displays error messages if the wallet is not connected or if there is insufficient balance.
 * Updates the processing state to prevent multiple transactions at the same time.
 */
  async onSellButtonClick() {
    if (this.isProcessing()) return; 
    this.isProcessing.set(true);
    try {
      this.walletAddress = this.localStorageService.getData('walletAddress');
        if (!this.walletAddress) {
            this.toastr.error("Please connect your wallet");
            this.isProcessing.set(false);
            return;
        }
        if(this.amountToSellInMatic > this.formattedBalance){
          this.toastr.error("Insufficient balance to sell token");
          this.isProcessing.set(false);
          return;
        }
        this.totalSellAmount = BigInt(this.amountToSellInMatic * this.multiplier);
        const sell_amount = Number(this.totalSellAmount) / 10 ** this.decimal;
        if (sell_amount > this.tokenMaximumSupply * 0.005) {
          this.toastr.error('Sell limit exceeded: You cannot sell more than the allowed maximum per transaction.');
          this.isProcessing.set(false);
          return;
        }
        const sellResponse = await this.contractService.sellToken(this.walletAddress,this.token, this.totalSellAmount.toString());
        console.log('sell response: ', sellResponse);
        const token = await this.handleTransactionConfirmation(sellResponse);
        if (!token) {
          this.isProcessing.set(false);
          // this.toastr.error('Transaction failed.');
          return;
        }
        const etherscanUrl = environment.TRANSACTION_HASH_URL+ `${sellResponse}`;
        this.toastr.success(
            `<a href="${etherscanUrl}" target="_blank" style="font-weight: bold; color: white; text-decoration: underline; hover: underline">Click here</a>`,
            "Sell transaction successful", {
                enableHtml: true,
                timeOut: 5000  // Set timeout to 5 seconds
            }
        );
        this.resetInput();
        this.isProcessing.set(false);
        this.getTokenPrice(this.token);
         await this.getWalletInfo();
    } catch (error: any) {
      this.isProcessing.set(false);
        if (error.message && error.message.includes('Referral code not found')) {
         console.error("Referral code not found:", error.message);
          return;
        }
      this.handleError(error);
      if (error instanceof ContractFunctionExecutionError) {
        const cause = error.cause
          .walk()
          .message.split(":")[2]
          .split("\n")[0]
          .trim();
        console.log(cause);
      }
    }
}

async getMaximumSupply() {
  const token_supply = await this.contractService.getMaxSupply(this.token);
  this.tokenMaximumSupply = Number(token_supply) / 10 ** this.decimal;
}

  ngOnDestroy(): void {
    this.socketService.disconnect();
  }

}
