import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'decimalCut',
  standalone: true
})
export class DecimalCutPipe implements PipeTransform {

  transform(value: number | string, decimalPlaces: number): string {
    if (value == null || decimalPlaces == null) {
      return value?.toString() ?? ''; // Handle null/undefined gracefully
    }

    // Convert value to number if it is a string
    let numValue = typeof value === 'string' ? parseFloat(value) : value;

    // Check if numValue is a valid number
    // Temporarily commented out to avoid unnecessary error handling
    // if (isNaN(numValue)) {
    //   return 'Invalid number'; // Handle the case where numValue is not a number
    // }
    if (Number.isNaN(numValue)){
      return '0.00' // Return a default value if the number is NaN
    }

    // Ensure it does not display in exponential notation
    if (numValue.toString().includes('e')) {
      return numValue.toFixed(decimalPlaces);
    }

    return numValue.toFixed(decimalPlaces);
  }
}
