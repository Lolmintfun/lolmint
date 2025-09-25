import { Directive, ElementRef, HostListener, Input, Output, EventEmitter } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

@Directive({
  standalone: true,
  selector: '[appFileValidator]'
})
export class FileValidatorDirective {
  @Input() allowedTypes: string[] = ['image/png', 'image/jpeg','image/gif','image/jpg','image/webp','image/svg+xml'];
  @Input() maxSize: number = 5 * 1024 * 1024; // default 2MB
  @Output() fileValidated = new EventEmitter<File>(); // Emit validated file

  constructor(private el: ElementRef, private toastr: ToastrService) {}

  @HostListener('change', ['$event'])
  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files[0];

    if (file) {
      // MIME type validation
      if (!this.allowedTypes.includes(file.type)) {
        this.toastr.error('Only PNG, JPEG and JPG files are allowed.');
        input.value = ''; // Reset file input
        return;
      }

      // File size validation
      if (file.size > this.maxSize) {
        this.toastr.error(`File is too large. Max size: ${this.maxSize / (1024 * 1024)}MB.`);
        input.value = ''; // Reset file input
        return;
      }

      // Emit validated file if all checks pass
      this.fileValidated.emit(file);
    }
  }
}
