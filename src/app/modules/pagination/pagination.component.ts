import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, HostListener } from '@angular/core';
import { TokenService } from '../../services/token.service';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.css']
})
export class PaginationComponent implements OnInit {
  @Input() currentPage: number = 1;
  @Input() itemsPerPage: number = 15;
  @Input() totalItems: number = 100;
  @Input() maxVisiblePages: number = 5; // Number of visible pages excluding first and last
  @Output() pageChanged = new EventEmitter<number>();

   // Adjust the max visible pages based on screen size
   private setPaginationLimit(): void {
    const width = window.innerWidth;

    // Example logic to set max visible pages based on screen width
    if (width < 600) {
      this.maxVisiblePages = 2;  // Mobile screens
    } else if (width < 900) {
      this.maxVisiblePages = 3;  // Tablet screens
    } else {
      this.maxVisiblePages = 5;  // Larger screens
    }
  }

  // Listen to window resize events to adjust pagination
  @HostListener('window:resize', ['$event'])
  onResize(event: Event): void {
    this.setPaginationLimit();
  }

  ngOnInit() {
    // Set initial value when component is initialized
    this.setPaginationLimit();
  }

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.itemsPerPage);
  }

  get visiblePages(): (number | string)[] {
    const pages: (number | string)[] = [];

    // Always show the first page
    pages.push(1);

    if (this.totalPages <= this.maxVisiblePages + 2) {
      // If the total pages fit within the visible range
      for (let i = 2; i < this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Add ellipsis and middle pages
      const startPage = Math.max(2, this.currentPage - Math.floor((this.maxVisiblePages - 1) / 2));
      const endPage = Math.min(this.totalPages - 1, startPage + this.maxVisiblePages - 2);

      if (startPage > 2) {
        pages.push('...'); // Ellipsis before middle pages
      }

      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }

      if (endPage < this.totalPages - 1) {
        pages.push('...'); // Ellipsis after middle pages
      }
    }

    // Always show the last page if more than one page exists
    if (this.totalPages > 1) {
      pages.push(this.totalPages);
    }

    return pages;
  }

  onPageClick(page: number | string): void {
    if (typeof page === 'number' && page !== this.currentPage) {
      this.currentPage = page;
      this.pageChanged.emit(this.currentPage);
    }
  }
  
  onPreviousClick(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.pageChanged.emit(this.currentPage);
    }
  }
  
  onNextClick(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.pageChanged.emit(this.currentPage);
    }

  }
}



