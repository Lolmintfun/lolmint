import { Component, OnInit } from '@angular/core';
import { SocketService } from '../../../../services/socket.service';
import { CommonModule } from '@angular/common';
import { DecimalCutPipe } from '../../../../pipes/decimal-cut.pipe';
import { TokenService } from '../../../../services/token.service';
import { Router } from '@angular/router';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-token-price-banner',
  standalone: true,
  imports: [CommonModule, DecimalCutPipe],
  templateUrl: './token-price-banner.component.html',
  styleUrl: './token-price-banner.component.css'
})
export class TokenPriceBannerComponent implements OnInit {

  tradeData: any[] = [];
  shakeIndexes: boolean[] = [false, false, false]; // Track shake state for each item
  protected twitter = environment.TWITTER
  protected telegram = environment.TELEGRAM
  protected tiktok = environment.TIKTOK

  constructor(private socketService: SocketService, private tokenService: TokenService, private router: Router){}

  ngOnInit(): void {

    this.getAllTrades();

    this.socketService.listingTrades().subscribe((data) => {  
      console.log('Trade data received: ', data);
      this.updateTradeData(data);
    })
  }

  
  /**
   * Updates trade data in separate indices in the same array based on the data
   * @param data 
   */
  updateTradeData(data: any){
    if(data.buyTokenUserDetails){
      this.tradeData[1] = data.buyTokenUserDetails;
      this.triggerShake(1);
    }else if(data.sellTokenUserDetails){
      this.tradeData[2] = data.sellTokenUserDetails;
      this.triggerShake(2);
    }else{
      this.tradeData[0] = data;
      this.triggerShake(0);
    }
  }

  
  /**
   * Gets all trades from the API
   */
  getAllTrades(){
    this.tokenService.getCompleteTrade().subscribe({
      next: (response) => {
        this.updateAllData(response);
        console.log('Response: ', response);
      }
    })
  }

  /**
   * Updates all data in the indices of the same array based on the data
   * @param response 
   */
  updateAllData(response: any){
    if(response.data.newlyCreatedCoin){
      this.tradeData[0] = response.data.newlyCreatedCoin;
      this.triggerShake(0);
    }

    if(response.data.buyTokenUserDetails){
      this.tradeData[1] = response.data.buyTokenUserDetails;
      setTimeout(() => {
        this.triggerShake(1);
      }, 10);
    }

    if(response.data.sellTokenUserDetails){
      this.tradeData[2] = response.data.sellTokenUserDetails;
      setTimeout(() => {
        this.triggerShake(2);
      }, 20);
    }
  }

  // Function to trigger the shake animation
  triggerShake(index: number) {
    this.shakeIndexes[index] = true;

    // Remove the shake class after the animation duration (0.5s)
    setTimeout(() => {
      this.shakeIndexes[index] = false;
    }, 500);
  }
  
  /**
   * Navigates to profile when the user clicks the username in the banner
   * @param wallet 
   */
  navigateToProfile(wallet: string){
    this.router.navigate(['/profile', wallet]);
  }

  
  /**
   * Navigates to token when the user clicks the coin ticker in the banner
   * @param token 
   */
  navigateToToken(token: string){
    this.router.navigate(['/token', token]);
  }
}
