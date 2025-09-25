import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterModule } from '@angular/router';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { TokenService } from '../../../../services/token.service';
import { AuthService } from '../../../../auth/service/auth.service';
import { ToastrService } from 'ngx-toastr';
import { LocalstroageService } from '../../../../services/localstroage.service';

@Component({
  selector: 'app-top-meme-coin',
  standalone: true,
  imports: [CarouselModule,CommonModule,RouterModule],
  templateUrl: './top-meme-coin.component.html',
  styleUrl: './top-meme-coin.component.css'
})
export class TopMemeCoinComponent implements OnInit {

  topMemeCoins: any[] = [];
  protected walletAddress: string | null = null

  constructor(private tokenService: TokenService, private router: Router, private authService: AuthService,
    private toastr: ToastrService, private localStorageService: LocalstroageService
  ){}

 ngOnInit(): void {
   this.walletAddress = this.localStorageService.getData('address');
   this.tokenService.getTopMemeCoin().subscribe({
    next: (response) => {
      this.topMemeCoins = response.data;
    }
   })
    this.authService.walletAddress$.subscribe(address => {
      if (address) {
        this.walletAddress = address;
      }
    })
 }

  /**
   * Navigates to token detail page
   * @param token - The token to navigate to its detail page.
   */
 navigateToToken(token: string){
  this.router.navigate(['/token',token]);
}

  /**
   * Navigate to create coin page
   * @remarks
   * If wallet is not connected, shows an error message and does not navigate.
   */
navigateToCreateCoin(): void {
  // Retrieve wallet address from localStorage
  this.walletAddress = this.localStorageService.getData('walletAddress');

  // Check if wallet address exists and is valid
  if (this.walletAddress && this.walletAddress.trim() !== '') {
    console.log('Navigating to create-coin with wallet:', this.walletAddress);
    this.router.navigate(['/create-coin']);
  } else {
    console.warn('Wallet address not found or invalid');
    this.toastr.error('Please connect your wallet first.');
  }
}
}
