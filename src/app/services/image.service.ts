import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ImageService {
private readonly validImageTypes: string[] = ['image/png', 'image/jpeg','image/gif','image/jpg','image/webp','image/svg+xml'];
private readonly maxFileSize: number = 5 * 1024 * 1024;

/**
 * Validate a file object to ensure it is an image and fits within the
 * specified size constraints.
*/
validateFile(file: File): { isValid: boolean; error?: string } {

  if (!this.validImageTypes.includes(file.type)) {
    return { isValid: false, error: 'Only JPEG, PNG , GIF, JPG , WEBP and SVG files are allowed.' };
  }
  if (file.size > this.maxFileSize) {
    return { isValid: false, error: 'File size exceeds 5 MB.' };
  }
  return { isValid: true };
 }
}
