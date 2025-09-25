import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';

@Component({
  selector: 'app-latest-meme-coin',
  standalone: true,
  imports: [CarouselModule,CommonModule],
  templateUrl: './latest-meme-coin.component.html',
  styleUrl: './latest-meme-coin.component.css'
})
export class LatestMemeCoinComponent {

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
}
