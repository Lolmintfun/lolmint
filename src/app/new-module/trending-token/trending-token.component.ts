import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { VerifyTokenServiceService } from '../../services/verify-token-service.service';
import { formatDistanceToNowStrict } from 'date-fns';
import { DecimalCutPipe } from '../../pipes/decimal-cut.pipe';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { TrendingToken } from '../../modules/interface/token-details';

@Component({
  selector: 'app-trending-token',
  standalone: true,
  imports: [CommonModule, DecimalCutPipe],
  templateUrl: './trending-token.component.html',
  styleUrls: ['./trending-token.component.css'],
})
export class TrendingTokenComponent implements OnInit {
  trendingToken: TrendingToken[] = [];

  constructor(
    private verifyTokenService: VerifyTokenServiceService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.getTrendingToken();
  }

  /**
   * Fetches trending tokens from the API and formats the response.
   */
  getTrendingToken(): void {
      this.verifyTokenService.gettrendingToken().subscribe({
        next: (response) => {
          console.log('Trending tokens response:', response);
          this.trendingToken = response.data.map((token: TrendingToken) => ({
            ...token,
            marketCap: Number(token.marketCap) || 0, // Convert string to number
            tradingVolume: Number(token.tradingVolume) || 0, // Ensure number
            formattedDate: this.formatDate(token.createdAt),
          }));
          console.log('Formatted trending tokens:', this.trendingToken);
        },
        error: (error) => {
          console.error('Error fetching trending tokens:', error);
        },
      })
  }

  /**
   * Formats a date string to a human-readable format (e.g., '5m ago').
   * @param date - The date string to format.
   * @returns Formatted string or 'Unknown' if invalid.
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
   * Handles a new token from the socket and adds it to trendingToken if it qualifies.
   * @param tokenData - The token data from the socket.
   */
  private handleNewToken(tokenData: TrendingToken): void {
    // Check if the token qualifies as trending (e.g., high trading volume or buyer count)
    // For simplicity, add if it has non-zero trading volume or buyer count
    if (tokenData.tradingVolume > 0 || tokenData.tokenBuyerCount > 0) {
      const newToken: TrendingToken = {
        ...tokenData,
        marketCap: String(tokenData.marketCap) || '0',
        tradingVolume: Number(tokenData.tradingVolume) || 0,
        formattedDate: this.formatDate(tokenData.createdAt),
      };
      // Add to the beginning of the list
      this.trendingToken = [newToken, ...this.trendingToken];
      // Limit to 20 tokens to match API response size
      if (this.trendingToken.length > 20) {
        this.trendingToken = this.trendingToken.slice(0, 20);
      }
    }
  }

  /**
   * Navigates to the coin details page.
   * @param tokenWalletAddress - The token's wallet address.
   */
  navigateToCoinDetail(tokenWalletAddress: string): void {
    this.router.navigate(['/token', tokenWalletAddress]);
  }

  /**
   * Navigates to the profile page.
   * @param walletAddress - The user's wallet address.
   */
  navigateToProfile(walletAddress: string): void {
    this.router.navigate(['/profile', walletAddress]);
  }

}