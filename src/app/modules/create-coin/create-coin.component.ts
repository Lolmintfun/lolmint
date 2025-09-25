import { CommonModule } from '@angular/common';
import { Component, ElementRef, Output, signal, ViewChild, EventEmitter} from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { ImageCroppedEvent, ImageCropperComponent } from 'ngx-image-cropper';
import { PinataService } from '../services/pinata.service';
import { ToastrService } from 'ngx-toastr';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CoinValidators } from './coin-validation';
import { ImageService } from '../../services/image.service';
import { ContractService } from '../../services/contract.service';
import {  getBalance, waitForTransactionReceipt } from '@wagmi/core';
import { Router } from '@angular/router';
import { catchError, firstValueFrom, switchMap, tap, throwError } from 'rxjs';
import { SharedDataService } from '../../services/shared-data.service';
import { environment } from '../../../environments/environment';
import { TokenService } from '../../services/token.service';
import { wagmiConfig } from '../../config/wagmi.config';
import { LocalstroageService } from '../../services/localstroage.service';
import { NumberCommaSeparatorPipe } from '../../pipes/number-comma-separator.pipe';
import { SocketService } from '../../services/socket.service';
import { validators } from '../shared/Validators/validators';
import { DecimalOnlyDirective } from '../shared/directive/decimal-only.directive';
import { parseUnits } from 'viem';
import { formatUnits } from 'viem';


@Component({
  selector: 'app-create-coin',
  standalone: true,
  imports: [ CommonModule, ImageCropperComponent, ReactiveFormsModule, ReactiveFormsModule, FormsModule, NumberCommaSeparatorPipe,DecimalOnlyDirective],
  templateUrl: './create-coin.component.html',
  styleUrl: './create-coin.component.css'
})
export class CreateCoinComponent {
  @Output() tokenFetch = new EventEmitter<any>();
  isModalOpen = false;
  isSuccessModalOpen = false;
  isEditImageModalOpen = false;
  imageChangedEvent: Event | null = null;
  isDragging = false;
  croppedImage: SafeUrl | string | null = null;

  ipfsHash: string = ''; // Holds the IPFS hash of the uploaded image
  coinForm!: FormGroup;
  jsonIPFS: string = '';
  isSubmitDisabled: any;
  errorMessage :any;
  imageUrl: string | ArrayBuffer | null = null;
  isGifImage: boolean = false; 
  walletAddress:any;
  loading = signal(false);
  txHash: any;
  token: any;
  selectedFile!: File ;
  isChangeTicker: boolean = false;
  tokenBasePrice:any;
  tokenBuyPolAmount!: any;
  tokenBuyAmount!: any;
  purchasedAmountInMatic!:any;
  tokenAmount: any;
  tokenValue!: any;
  symbol: string = environment.SYMBOL;
  protected balanceOf: any;

  // coinCreate: boolean = false;


  constructor(
    private sanitizer: DomSanitizer,private fb:FormBuilder,
    private imageService:ImageService,
    private toastr:ToastrService,
    private contractService:ContractService,
    private router:Router,
    private pinataService: PinataService,
    private sharedDataService: SharedDataService,
    private tokenService: TokenService,
    private localStorageService: LocalstroageService,
    private socketService: SocketService
  ) {
   this.initForm();
  }

  // Access the file input element
  @ViewChild('fileInput') fileInput!: ElementRef;


  ngOnInit(){
    this.getInitialPrice()
    this.walletAddress = this.localStorageService.getData('walletAddress');
    this.fetchWalletBalance(this.walletAddress);
  }
/**
 * Initializes the form group for coin creation with form controls
 * for username, telegram, ticker, twitter, and description.
 * Each form control is assigned specific validators from CoinValidators.
 */
  initForm() {
    this.coinForm = this.fb.group({
      profileFile: ['', CoinValidators.profileImage],
      coin_name: ['', CoinValidators.usernameValidators],
      telegram: ['', validators.telegramValidators],
      ticker: ['', CoinValidators.tickerValidators],
      twitter: ['', validators.twitterValidators],
      description: ['', CoinValidators.descriptionValidators],
    });
  }
/** 
 * Opens the file input element and marks the form control as touched.
 */
  openFileSelector() {
    this.fileInput.nativeElement.click();
    this.coinForm.get('profileFile')?.markAsTouched();
  }

/**
 * Opens the modal and validates the form before opening it.
 */
  openModal() {
    if(this.coinForm.invalid){
      return this.coinForm.markAllAsTouched();
    }
    
    this.isModalOpen = true;
  }
  /**
   * Closes the modal and resets the form.
   */
  closeModal() {
    this.isModalOpen = false;
  }
  /**
   * Closes the success modal and resets the form.
   */
  closeSuccessModal() {
    this.router.navigate(['/']);
    
  }

  goBack(){
    this.router.navigate(['/']);
  }
  /**
   * Opens the token details page in a new tab.
   * It first sets the token details status to true using the shared data service.
   * @param token - The token object that was created successfully.
   */
  openView(token: any) {
    console.log("token",token);
    const tokenCreatedSuccessfully = true; 
    this.sharedDataService.updateTokenDetailsStatus(tokenCreatedSuccessfully);     
    this.router.navigate(['/token',token]);
  }

  /**
   * Closes the success modal and resets the form.  
   */
  handleCancel() {
    this.purchasedAmountInMatic = '';
    this.tokenBuyPolAmount = '';
    this.tokenBuyAmount = '';
    this.errorMessage = '';
    this.isChangeTicker = false 
    this.closeModal();
  }

  /**
   * Calls the success modal and passes the currently selected file and the current time
   * if the form is valid. Otherwise, it does nothing.
   */
  async onCreateCoinClick(){
    if (this.coinForm.valid) {
      const fee = await this.contractService.creationFee();
      const oneMatic = 10 ** 18;
      const creationFee = Number(fee) / oneMatic;
      await this.fetchWalletBalance(this.walletAddress);
      if(this.balanceOf < creationFee){
      this.toastr.error('Insufficient balance to create coin');
      this.handleCancel();
      return
      }
      const currentTime = new Date().toISOString();
      this.successModal(this.selectedFile, currentTime);
    }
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
   * Called when a file is selected for upload.
   * Reads the selected file and updates the 'selectedFile' property.
   * @param event The file change event object.
   */
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }

  /**
   * Uploads a file to IPFS using the Pinata service and updates the form with the returned IPFS hash.
   * 
   * @param file - The file to be uploaded.
   * @returns An Observable that emits the upload response or an error if the upload fails.
   * 
   * The function uses the Pinata service to upload the file and taps into the response to extract
   * and store the IPFS hash. It also updates the form control 'imageCID' with the IPFS hash. 
   * In case of an error during the upload process, it logs the error and throws a custom error.
   */
  uploadFile(file: File) {
    return this.pinataService.uploadFileToIPFS(file).pipe(
      tap((response) => {
        if (response && response.IpfsHash) {
          this.ipfsHash = response.IpfsHash; // Store the IPFS hash
          this.coinForm.patchValue({ imageCID: this.ipfsHash }); // Set the CID in the form
        } else {
          throw new Error('Unexpected response format or missing CID');
        }
      }),
      catchError((error) => {
        console.error('Error uploading file:', error);
        return throwError(() => new Error('Failed to upload file to IPFS'));
      })
    );
  }
  
  /**
   * Uploads the data in the form to IPFS as a JSON blob.
   * @param currentTime The current time in ISO string format.
   * @returns An observable that resolves with the IPFS hash of the uploaded JSON.
   * @throws An error if the response from the Pinata service is not as expected.
   */
  uploadJSON(currentTime: string) {
    const data = {
      name: this.coinForm.value.coin_name,
      description: this.coinForm.value.description,
      ticker: this.coinForm.value.ticker,
      telegram: this.coinForm.value.telegram,
      twitter: this.coinForm.value.twitter,
      imageCID: this.ipfsHash,
      timestamp: currentTime
    };
  
    return this.pinataService.uploadJSONToIPFS(data).pipe(
      tap((response) => {
        if (response && response.IpfsHash) {
          this.jsonIPFS = response.IpfsHash;
        } else {
          throw new Error('Unexpected response format or missing CID');
        }
      }),
      catchError((error) => {
        console.error('Failed to upload data:', error);
        return throwError(() => new Error('Failed to upload JSON to IPFS'));
      })
    );
  }

  /**
   * Switches the token buy amount between POL and the token ticker.
   * @remarks
   * Resets the input fields when switching.
   */
  switchToken(){
    this.isChangeTicker = !this.isChangeTicker;
    this.purchasedAmountInMatic = '';
    this.tokenBuyAmount = '';
    this.tokenBuyPolAmount = '';
  }

  /**
   * Handles changes in the input model and updates the token value accordingly.
   * 
   * This function listens for changes in the input field. Based on the `isChangeTicker` flag,
   * it determines whether to update the POL value or the Buy value. It logs the event to the console
   * for debugging purposes.
   * 
   * @param event - The input event data.
   */
  onModelChange(event: any) {
    console.log('event triger')
    if (this.isChangeTicker) {
      this.setPolValue(event);
    } else {
      this.setBuyValue(event);
    }
  }
 
  /**
   * Retrieves the initial price of the token from the contract service.
   * This function fetches the initial price of the token and assigns it to the
   * `tokenBasePrice` property.
   */
  async getInitialPrice() {
    this.tokenBasePrice  = await this.contractService.getTokenInitialPrice()
  }
/**
 * Sets the POL value for the given input value.
 * This function calculates the token's POL value based on the specified input value
 * and the token's base price. The calculated POL value is assigned to the
 * `tokenBuyPolAmount` property.
 * @param value - The input value to calculate the POL value from.
 */
  setPolValue(value: number) {
    this.tokenValue = value;
    const baseValue = Number(this.tokenBasePrice) / Math.pow(10, 18);
      console.log("base value for sell", baseValue);
      this.tokenBuyPolAmount = value * baseValue;
      console.log("the tokenPOL Value",this.tokenBuyPolAmount)
  }

/**
 * Calculates the token buy amount based on the input value and the token's base price.
 * If the value is not zero, it computes the equivalent token amount in MATIC and
 * assigns it to the `tokenBuyAmount` property.
 * @param value - The input value to calculate the token buy amount from.
 */
setBuyValue(value: number) {
  const baseValue = Number(this.tokenBasePrice) / Math.pow(10, 18);
  const oneMatic = 1 / baseValue;
  const rawAmount = (value !== 0 && value) ? value * oneMatic : 0;

  // format result: strip floating noise but keep decimals when needed
  // Hot fix for now
  this.tokenBuyAmount = Number(rawAmount.toFixed(8));

  console.log("the token Value", this.tokenBuyAmount);
}
  
  /**
   * Closes the edit image modal and resets the form.
   */
  async successModal(file: File, currentTime: string) {
    this.loading.set(true);

    const tokenName = this.coinForm.get('coin_name')?.value;
    const tokenSymbol = this.coinForm.get('ticker')?.value;
    this.walletAddress = this.localStorageService.getData('walletAddress');

    if (!this.walletAddress) {
      this.handleTransactionError('Please connect your wallet');
      return;
    }

    try {
      // Step 1: Upload file and JSON to IPFS
      await firstValueFrom(
        this.uploadFile(file).pipe(
          switchMap(() => this.uploadJSON(currentTime))
        )
      );

      // Step 2: Create coin
      const oneMatic = 10 ** 18;
      const fee = await this.contractService.creationFee();
      const creationFee = Number(fee) / oneMatic;
      console.log('Creation fee:', creationFee);

      const byCoinTx = await this.contractService.createCoin(
        this.walletAddress,
        tokenName,
        tokenSymbol,
        this.jsonIPFS,
        creationFee
      );
      console.log('Create coin transaction:', byCoinTx);

      // Step 3: Confirm coin creation transaction
      this.token = await this.handleTransactionConfirmation(byCoinTx.hash);
      if (!this.token) {
        this.handleTransactionError('Transaction confirmation failed');
        return;
      }

      // Step 4: Wait for socket confirmation of trade listing
      await this.socketService.connectWithCoinAddress(this.token);
      await firstValueFrom(this.socketService.listingTrades());

      console.log('Trade listing confirmed');

      // Step 5: Proceed with token purchase if applicable

      // Hot fix
      const purchase = this.isChangeTicker ? this.tokenBuyPolAmount : this.purchasedAmountInMatic;
      this.tokenAmount = (this.tokenBuyAmount || this.tokenValue);
      const amount = parseUnits(this.tokenAmount.toString(), 18);
      this.tokenAmount = amount.toString(); 
      // Purchase token amount
      const buyTokenAmountRaw = await this.contractService.purchaseToken(this.token, this.tokenAmount);

      // Make sure TypeScript knows this is a BigInt
      const buyTokenAmount = buyTokenAmountRaw as bigint; // type assertion

      // Or, if it might be a string/number from contract
      // const buyTokenAmount = BigInt(buyTokenAmountRaw);

      const buyPurchase = formatUnits(buyTokenAmount, 18); // 18 decimals
      console.log('Buy purchase:', buyPurchase); // → "0.28"
      // if (purchase > 0) {
      //   const buyToken = await this.contractService.buyToken(this.token, this.tokenAmount, purchase);
      //   const tokenResult = await this.handleTransactionConfirmation(buyToken.hash);

      //   const etherscanUrl = `${environment.TRANSACTION_HASH_URL}${buyToken.hash}`;
      //   this.toastr.success(
      //     `<a href="${etherscanUrl}" target="_blank" style="font-weight: bold; color: white; text-decoration: underline; hover: underline">Click here</a>`,
      //     'Buy transaction successful',
      //     { enableHtml: true, timeOut: 5000 }
      //   );
      // }
      if (purchase > 0) {
      try {
        // const max_supply = await this.contractService.getMaxSupply(this.token);
        // const maximumSupply = Number(max_supply)/ 10 ** 18;
        // const creator_purchase = maximumSupply * 0.25;
        // if (this.tokenAmount > creator_purchase) {
        //   this.toastr.error('Purchase limit exceeded: The creator can only buy up to 25% of the total token supply.');
        //   this.finalizeSuccess();
        //   return;
        // }
        const buyToken = await this.contractService.buyToken(this.token, this.tokenAmount, buyPurchase, true);
        const transactionResult = await this.handleTransactionConfirmation(buyToken);

        if (transactionResult) {
          
          const etherscanUrl = `${environment.TRANSACTION_HASH_URL}${buyToken}`;
          this.toastr.success(
            `<a href="${etherscanUrl}" target="_blank" style="font-weight: bold; color: white; text-decoration: underline;">Click here</a>`,
            'Buy transaction successful',
            { enableHtml: true, timeOut: 5000 }
          );
          
        }
      } catch (buyError: any) {
        if (buyError.message?.includes('User rejected')) {
        this.toastr.error('Transaction rejected by user.');
      } else if (typeof buyError === 'string') {
        this.toastr.error(buyError);
      } else {
        console.error('Error:', buyError);
        this.toastr.error('An error occurred. Please try again.');
      }
      }
    }

      // Step 6: Finalize
      this.finalizeSuccess();
    } catch (error: any) {
      this.handleTransactionError(error);
    }
  }

/**
 * Handles transaction errors by resetting relevant UI states and displaying an error message.
 * Stops loading animations, closes modals, clears the cropped image, and resets the form.
 * If the error indicates a user rejection, it displays a specific message, otherwise logs
 * the error and shows a generic error notification.
 * 
 * @param error - The error object or message to handle.
 */

    private handleTransactionError(error: any): void {
      this.loading.set(false);
      this.isModalOpen = false;
      this.isSuccessModalOpen = false;

      if (error.message?.includes('User rejected')) {
        this.toastr.error('Transaction rejected by user.');
      } else if (typeof error === 'string') {
        this.toastr.error(error);
      } else {
        console.error('Error:', error);
        this.toastr.error('An error occurred. Please try again.');
      }
    }

    /**
     * Finalizes the success state of the component by setting the success modal open, clearing the cropped image, resetting the form, and stopping the loading animation.
     */
    private finalizeSuccess(): void {
      this.isSuccessModalOpen = true;
      this.croppedImage = null;
      this.coinForm.reset();
      this.loading.set(false);
    }

  
  /**
   * Handles errors that may occur during the create coin or buy token process.
   * Shows an error message to the user based on the error code.
   * @param error The error object to handle
   */
  handleError(error: any) {
        if (error.code == 4001) {
      this.toastr.error('User rejected');
    } else {
      const errorMessage = error.shortMessage || 'An error occurred';
      this.toastr.error(errorMessage);
    }
  }

/**
   * Waits for the given transaction to be confirmed and updates the component state accordingly.
   * @param hash The transaction hash
   * @throws {Error} If the transaction hash is invalid
   * @throws {Error} If the transaction fails to confirm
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
      this.toastr.error('Transaction failed.');
      return undefined;
    }
  } catch (error: any) {
      console.error('Full error object:', error);

      let reason = error.message || 'Transaction failed';

      // Extract only the revert reason using regex
      const match = reason.match(/Execution reverted with reason: ([^:]+)/i);
      if (match && match[1]) {
        reason = match[1].trim();
      }

      this.toastr.error(reason);
      return undefined;
    }

  }

  /**
  * Handles the file change event and validates the selected file.
  * If the file is valid, it updates the cropped image and form control.
  * If the file is not valid, it sets the error message and marks the form control as touched.
  * @param event The file change event object.
  */
 fileChangeEvent(event: any): void {
  this.onFileSelected(event);
  const fileInput = event.target as HTMLInputElement;
  if (fileInput?.files?.length) {
    const selectedFile = fileInput.files[0];
    const validation = this.imageService.validateFile(selectedFile);

    if (!validation.isValid) {
      this.errorMessage = validation.error;
      this.coinForm.get('profileFile')?.setErrors({ [validation.error as string]: true });
      return;
    }

    // Check if the file is a GIF and handle it differently
    this.isGifImage = selectedFile.type === 'image/gif';
    if ( this.isGifImage) {
      this.isEditImageModalOpen = true;
      this.imageChangedEvent = event;
      this.croppedImage = URL.createObjectURL(selectedFile);
    } else {
      this.isEditImageModalOpen = true;
      this.croppedImage = URL.createObjectURL(selectedFile);
      this.uploadImageToIPFS(fileInput.files[0]);
      this.imageChangedEvent = event;
    }

    const file = (event.target as HTMLInputElement).files?.[0];

    if (file) {
      this.imageUrl = URL.createObjectURL(file);
      this.coinForm.patchValue({ profileFile: file });
    }
    this.coinForm.patchValue({ profileFile: selectedFile });
    this.coinForm.get('profileFile')?.markAsTouched();
  } else {
    this.coinForm.get('profileFile')?.markAsTouched();
  }
}

/**
 * Lifecycle hook that is called when the component is destroyed.
 * It revokes the object URL associated with the image to release memory.
 */
ngOnDestroy() {
  if (this.imageUrl) {
    URL.revokeObjectURL(this.imageUrl as any);
  }
}

  /**
   * Uploads image to ipfs using pinata
   * @param file 
   */
  uploadImageToIPFS(file: File) {
    this.pinataService.uploadFileToIPFS(file).subscribe(
      (response) => {
        this.ipfsHash = response.IpfsHash; // Store the IPFS hash
        // Set the imageCID in the form after successful upload
        this.coinForm.patchValue({ imageCID: this.ipfsHash }); // Store CID in form without accessing it elsewhere
      },
      (error) => {
        console.error('Error uploading file:', error);
        if(error.error.error.details.includes('due to plan usage limit')) {
        this.toastr.error('Image upload limit reached. Please try again later.'); 
        this.isEditImageModalOpen = false;
        this.croppedImage = null;
        }else{
          this.isEditImageModalOpen = false;
          this.croppedImage = null;
          this.toastr.error('Error uploading image. Please try again.');
        }
      }
    );
  }


  /**
   * Delete the profile image and mark the form control as dirty to trigger validation
   */
  deleteImage(): void {
    this.croppedImage = null; // Reset cropped image to null
    this.coinForm.patchValue({ profileFile: null }); // Clear the form control value
    this.coinForm.get('profileFile')?.markAsDirty(); // Mark as touched to trigger validation message  }
  }

  /**
   * Event handler for the imageCropped event of the ngx-image-cropper component.
   * Sets the croppedImage property to the object URL of the cropped image.
   * @param event The imageCropped event object.
   */
  imageCropped(event: ImageCroppedEvent) {
    this.croppedImage = this.sanitizer.bypassSecurityTrustUrl(event.objectUrl as any);
  }
  imageLoaded() {}
  cropperReady() {}
  loadImageFailed() {}

  onDragOver(event: DragEvent): void {
    event.preventDefault(); // Prevent the default behavior (open as link for some elements)
    this.isDragging = true;
  }

  /**
   * Handles the drag leave event on the drop area. 
   * Sets the isDragging flag to false to remove the dragging styles.
   * @param event The drag leave event object.
   */
  onDragLeave(event: DragEvent): void {
    this.isDragging = false;
  }

  /**
   * Handles the drop event on the drop area. 
   * Prevents the default behavior of the event to allow for custom drop handling 
   * and sets the isDragging flag to false to remove the dragging styles.
   * @param event The drop event object.
   */
  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;

    if (event.dataTransfer && event.dataTransfer.files.length > 0) {
      const file = event.dataTransfer.files[0];

      const validation = this.imageService.validateFile(file);
      if (!validation.isValid) {
        this.errorMessage = validation.error; 
        this.coinForm.get('profileFile')?.setErrors({ [validation.error as string]: true });
        return;
      }
      // Simulate a file selection in the hidden input
      this.fileChangeEvent({ target: { files: event.dataTransfer.files } });

      // Open the edit image modal
      this.isEditImageModalOpen = true;

      // Clear drag data
      event.dataTransfer.clearData();
    }
  }

  // Handlers for modal and image changes
  openEditImageModal() {
    this.isEditImageModalOpen = true;
  }

  /**
   * Closes the edit image modal and resets the form.
   */
  closeEditImageModal() {
    this.isEditImageModalOpen = false;
    this.croppedImage = null;
    this.coinForm.patchValue({ profileFile: null });
    this.coinForm.get('profileFile')?.markAsDirty(); 
  }
 
  /**
   * Handles the change event of the file input element.
   */
  changeImage() {
    this.fileInput.nativeElement.click();
  }

  /**
   * Handles the upload event of the file input element.
   */
  uploadImage() {
    console.log('Image uploaded or cropped');
    this.isEditImageModalOpen = false;
  }

  aspectRatio: number = 4 / 3; // Default aspect ratio
  // Method to change the aspect ratio dynamically
  setAspectRatio(width: 149, height: 149) {
    this.aspectRatio = width / height;
  }



}
