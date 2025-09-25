import { ChangeDetectorRef, Component, Input, OnDestroy, OnInit, OnChanges } from '@angular/core';
import { TokenService } from '../../../../services/token.service';
import { SocketService } from '../../../../services/socket.service';
import { CommonModule } from '@angular/common';
import { DecimalCutPipe } from "../../../../pipes/decimal-cut.pipe";
import { getAddress } from 'viem';
import { Router } from '@angular/router';

@Component({
  selector: 'app-holders-distribution',
  standalone: true,
  imports: [CommonModule, DecimalCutPipe],
  templateUrl: './holders-distribution.component.html',
  styleUrls: ['./holders-distribution.component.css']
})
export class HoldersDistributionComponent implements OnInit, OnDestroy, OnChanges {

  @Input() tokenAddress: string = ''; // Accept tokenAddress from the parent component
  holders: any[] = []; // Directly using an array
  creatorWalletAddress: string = '';
  completeTokenData: any[] = [];
  socketConnected: boolean = false;

  constructor(
    private tokenService: TokenService, 
    private socketService: SocketService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.setupDataForNewToken();
  }
  
  
  /**
   * on changes
   * Checks if the token address has changed
   */
  ngOnChanges(): void {
    // Only update if the token address has changed
    if (this.tokenAddress) {
      this.tokenAddress = getAddress(this.tokenAddress);  // Process the token address
      this.holders = [];  // Clear previous holders data
      this.completeTokenData = [];  // Clear previous complete token data

      this.setupDataForNewToken();
    }
  }

  
  /**
   * Setups data for new token
   * Makes the holders array empty before getting the data from the API
   */
  private setupDataForNewToken(): void {
    if (this.tokenAddress) {
      // Disconnect the existing socket connection before setting up a new one
      if (this.socketConnected) {
        this.socketService.disconnect(); // Disconnect old socket connection
        this.socketConnected = false;
      }
  
      // Reset the holders array and other data to ensure previous data is cleared
      this.holders = []; 
      this.completeTokenData = [];
  
      // Load the new token data and setup socket connection for the new coin
      this.loadHolders();
      this.setupSocketConnection();
    }
  }

  
  /**
   * Loads holders from the api based on the token address
   * Data will be stored in the holders array
   */
  loadHolders(): void {
  this.holders = [];  // Clear out the previous data immediately before loading the new data
  this.tokenService.getTokenData(this.tokenAddress).subscribe({
    next: (response) => {
      if(this.tokenAddress === response?.data?.tokenDetails?.token){
        if (response && response.data && Array.isArray(response.data.holdersDistribution)) {
          this.completeTokenData = response.data;
          this.holders = response.data.holdersDistribution;
          this.creatorWalletAddress = response.data.tokenDetails.userId.walletAddress;
          this.cdr.detectChanges();  // Trigger change detection to ensure UI is updated
        } else {
          console.warn('No valid holders distribution found in response:', response);
        }
      }
    },
    error: (err) => {
      console.error('Error fetching token data:', err);
    }
  });
}


  /**
   * Setups socket connection based on the token address
   * Socket listens for both buy and sale
   * Data from the socket is added to the holders array
   */
  setupSocketConnection(): void {
    if (this.tokenAddress) {
      
      // Establish the new socket connection for the updated token address
      this.socketService.connectWithCoinAddress(this.tokenAddress);
  
      this.socketConnected = true;
  
      // Listen for events and update the holders data accordingly
      this.socketService.listenForBuyToken().subscribe({
        next: (data) => {
          this.creatorWalletAddress = data.tokenDetails.userId.walletAddress;
          if (data && Array.isArray(data.holdersDistribution)) {
            this.updateHolders(data.holdersDistribution); // Update holders data
          } else {
            console.warn('Invalid data received from socket (Buy):', data);
          }
        },
        error: (err) => {
          console.error('Error in socket subscription (Buy):', err);
        }
      });
  
      this.socketService.listenForSellToken().subscribe({
        next: (data) => {
          this.creatorWalletAddress = data.tokenDetails.userId.walletAddress;
          if (data && Array.isArray(data.holdersDistribution)) {
            this.updateHolders(data.holdersDistribution); // Update holders data
          } else {
            console.warn('Invalid data received from socket (Sell):', data);
          }
        },
        error: (err) => {
          console.error('Error in socket subscription (Sell):', err);
        }
      });
    } else {
      console.error('Token address is missing, unable to establish socket connection.');
    }
  }
  
  /**
   * Updates holders data based on the user wallet address
   * @param newHolders 
   * If the user wallet address is already in the data then the user's data will be updated
   * If the user wallet address is not in the data then the user's data will be added newly 
   */
  updateHolders(newHolders: any[]): void {
    if (newHolders && Array.isArray(newHolders)) {
      newHolders.forEach((newHolder) => {
        const existingHolderIndex = this.holders.findIndex(holder => holder.userId.walletAddress === newHolder.userId.walletAddress);
  
        if (existingHolderIndex !== -1) {
          // Update existing holder's data
          this.holders[existingHolderIndex] = { ...this.holders[existingHolderIndex], ...newHolder };
        } else {
          // Add new holder
          this.holders.push(newHolder);
        }
      });
  
      // Sort the holders array based on the holding percentage
      this.holders.sort((a, b) => b.holdingPercentage - a.holdingPercentage);
  
      // Trigger change detection to update the UI
      this.cdr.detectChanges();
    } else {
      console.warn('No new holders data provided for update.');
    }
  }
  
  

  /**
   * Navigates to profile
   * @param wallet 
   */
  navigateToProfile(wallet: string){
    this.router.navigate(['/profile', wallet]);
  }

  
  /**
   * on destroy
   * Disconnects the socket connection
   */
  ngOnDestroy(): void {
    if (this.socketConnected) {
      this.socketService.disconnect();
    }
  }
}
