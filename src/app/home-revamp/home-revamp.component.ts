import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FooterNewComponent } from '../modules/shared/components/footer-new/footer-new.component';
import { FormsModule } from '@angular/forms';
import { VerifiedTokenComponent } from "../new-module/verified-token/verified-token.component";
import { TrendingTokenComponent } from "../new-module/trending-token/trending-token.component";
import { AllTokenComponent } from "../new-module/all-token/all-token.component";
import { SpinRewardsComponent } from "../new-module/spin-rewards/spin-rewards.component";
import { VerifyTokenServiceService } from '../services/verify-token-service.service';
import { LocalstroageService } from '../services/localstroage.service';
import { ToastrService } from 'ngx-toastr';
import { SliderComponent } from '../new-module/slider/slider.component';
import { NavbarNewComponent } from '../modules/shared/components/navbar-new/navbar-new.component';
import { TokenPriceBannerNewComponent } from '../modules/shared/components/token-price-banner-new/token-price-banner-new.component';
import { SpinRewardsNewComponent } from '../new-module/spin-rewards-new/spin-rewards-new.component';
import { FooterRevampComponent } from '../modules/shared/components/footer-revamp/footer-revamp.component';
import { NavbarRevampComponent } from '../modules/shared/components/navbar-revamp/navbar-revamp.component';
import { AllTokenRevampComponent } from '../new-module/all-token-revamp/all-token-revamp.component';

@Component({
  selector: 'app-home-revamp',
  standalone: true,
  imports: [CommonModule, RouterModule, FooterRevampComponent, FormsModule, VerifiedTokenComponent, TrendingTokenComponent, AllTokenRevampComponent, SpinRewardsNewComponent, SliderComponent, NavbarRevampComponent, TokenPriceBannerNewComponent],
    templateUrl: './home-revamp.component.html',
  styleUrl: './home-revamp.component.css'
})
export class HomeRevampComponent implements OnInit {

  protected creatorDetails: any = {}

  constructor(
    private verifyTokenService: VerifyTokenServiceService,
    private router: Router,
    private localStorageService: LocalstroageService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.getCreatorDetails();
  }

/**
 * Get Creator month details
 */
  getCreatorDetails(){
    this.verifyTokenService.getCreatorDetails().subscribe({
      next: (response) => {
        this.creatorDetails = response.data;
        console.log(this.creatorDetails);
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

  /**
   * Navigate to the profile page
   * @param walletAddress 
   */
  navigateToProfilePage(walletAddress: string){
    this.router.navigate(['/profile',walletAddress]);
  }

/**
 * Navigates to the create coin page.
 */

  navigateToCreateCoin(){
    const walletAddress =this.localStorageService.getData('walletAddress')
    if(!walletAddress){
      this.toastr.error('Please connect your wallet.');
      return
    }
    this.router.navigate(['/create-coin'])
  }
  
}