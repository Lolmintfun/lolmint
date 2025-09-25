import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { VerifyTokenServiceService } from '../../services/verify-token-service.service';
import { formatDistanceToNowStrict } from 'date-fns';
import { DecimalCutPipe } from '../../pipes/decimal-cut.pipe';
import { Router } from '@angular/router';
import { SocketService } from '../../services/socket.service';


@Component({
  selector: 'app-verified-token',
  standalone: true,
  imports: [CommonModule,DecimalCutPipe],
  templateUrl: './verified-token.component.html',
  styleUrl: './verified-token.component.css'
})
export class VerifiedTokenComponent implements OnInit {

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
}
