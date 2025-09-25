import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'numberSuffix',
  standalone: true
})
export class NumberSuffixPipe implements PipeTransform {

  
  /**
   * Transforms number suffix pipe
   * @param value 
   * @param [args] 
   * @returns transform 
   */
  transform(value: any, args?: any): string {
    if (value === null || value === undefined || isNaN(value)) {
      return '';
    }

    // Ensure that value is a number
    const numValue = parseFloat(value);

    if (numValue >= 1_000_000_000) {
      return (numValue / 1_000_000_000).toFixed(1).replace(/\.0$/, '') + 'B';
    }
    if (numValue >= 1_000_000) {
      return (numValue / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
    }
    if (numValue >= 1_000) {
      return (numValue / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
    }

    // If it's less than 1000, keep 4 decimal places
    const formattedValue = numValue.toFixed(2);
    return formattedValue.replace(/(\.\d+?)0+$/, '$1').replace(/\.$/, '');
  }
}
