import { Component } from '@angular/core';
import { HeroComponent } from "./components/hero/hero.component";
import { LatestMemeCoinComponent } from "./components/latest-meme-coin/latest-meme-coin.component";
import { TopMemeCoinComponent } from "./components/top-meme-coin/top-meme-coin.component";
import { UsersListComponent } from "./components/users-list/users-list.component";
import { FooterComponent } from "../shared/components/footer/footer.component";
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, HeroComponent, LatestMemeCoinComponent, TopMemeCoinComponent, UsersListComponent, FooterComponent],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.css'
})
export class LandingComponent {

}
