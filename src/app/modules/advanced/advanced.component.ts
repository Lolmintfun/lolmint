import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';

@Component({
  selector: 'app-advanced',
  standalone: true,
  imports: [CarouselModule,CommonModule],
  templateUrl: './advanced.component.html',
  styleUrl: './advanced.component.css'
})
export class AdvancedComponent {

  customOptions: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: false,
    pullDrag: false,
    dots: false,
    navSpeed: 500,
    autoplay: true,
    autoplayTimeout: 3000,
    autoplaySpeed: 500,
    nav: true,
    navText:["<img src='assets/images/preview.svg'>", "<img src='assets/images/next.svg'>"],
    lazyLoad:true,
    responsive: {
      0: {
        items: 1,
        margin: 10
      },
      640: {
        items: 2,
        margin: 10
      },
      768: {
        items: 3,
        margin: 10
      },
      1199: {
        items: 4,   
        margin: 10
      },
      1280: {
        items: 4,
        margin: 24
      }
    }
  }
  
    // dropdown
    isDropdownOpen = false;
    isDropdownOpen1 = false;

    toggleDropdown() {
      this.isDropdownOpen = !this.isDropdownOpen;
    }
    filterDropdown() {
      this.isDropdownOpen1 = !this.isDropdownOpen1;
    }
}
