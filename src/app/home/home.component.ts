import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { HeaderComponent } from "../header/header.component";
import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FooterComponent } from "../modules/shared/components/footer/footer.component";
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [HeaderComponent, CarouselModule, CommonModule, RouterModule, FooterComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit{
  customOptions: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: false,
    pullDrag: false,
    dots: true,
    navSpeed: 500,
    autoplay: true,
    autoplayTimeout: 3000,
    autoplaySpeed: 500,
    nav: false,
    lazyLoad:true,
    responsive: {
      0: {
        items: 1
      },
      768: {
        items: 1
      },
      1024: {
        items: 1
      }
    }
  }

  customOptions1: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: false,
    pullDrag: false,
    dots: false,
    navSpeed: 500,
    autoplay: true,
    autoplayTimeout: 3000,
    autoplaySpeed: 500,
    nav: false,
    lazyLoad:true,
    margin: 24,
    responsive: {
      0: {
        items: 1
      },
      640: {
        items: 1
      },
      768: {
        items: 2
      },
      1024: {
        items: 3
      }
    }
  }

  // Tab
  selectedTab = 0;
  tabs = [
    { title: 'Following' },
    { title: 'Trend' },
  ];
  isBrowser = false;
  constructor(@Inject(PLATFORM_ID) private platformId: Object){}

  ngOnInit(): void {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }


  selectTab(index: number) {
    this.selectedTab = index;
  }


  // dropdown
  isDropdownOpen = false;
  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }
}
