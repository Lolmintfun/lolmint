import { Component } from '@angular/core';
// import { NavbarComponent } from "../modules/shared/components/navbar/navbar.component";
import { RouterModule } from '@angular/router';
import { HeroComponent } from "../modules/landing/components/hero/hero.component";
import { UsersListComponent } from "../modules/landing/components/users-list/users-list.component";
import { TopMemeCoinComponent } from "../modules/landing/components/top-meme-coin/top-meme-coin.component";
// import { TokenPriceBannerComponent } from "../modules/shared/components/token-price-banner/token-price-banner.component";
import { CommonModule } from '@angular/common';
// import { TokenPriceBannerNewComponent } from "../modules/shared/components/token-price-banner-new/token-price-banner-new.component";
// import { NavbarNewComponent } from "../modules/shared/components/navbar-new/navbar-new.component";
import { NavbarRevampComponent } from '../modules/shared/components/navbar-revamp/navbar-revamp.component';
import { TokenPriceBannerRevampComponent } from '../modules/shared/components/token-price-banner-revamp/token-price-banner-revamp.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, NavbarRevampComponent, RouterModule, HeroComponent, UsersListComponent, TopMemeCoinComponent, TokenPriceBannerRevampComponent],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css'
})
export class LayoutComponent {

}
