import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncatePipe',
  standalone: true
})
export class TruncatePipePipe implements PipeTransform {
 
  /**
   * Transforms truncate pipe pipe
   * @param value 
   * @param [args] 
   * @returns transform 
   */
  transform(value: string, args?: any): string {
    if (!value || value.length <= 8) {
      return value; // Return the full string if it's shorter than or equal to 8 characters
    }
    
    const firstPart = value.slice(0, 4);
    const lastPart = value.slice(-4);
    
    return `${firstPart}....${lastPart}`;
  }

}
