import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'numberCommaSeparator',
  standalone: true,
})
export class NumberCommaSeparatorPipe implements PipeTransform {
  transform(value: number | string): string {
    if (value === null || value === undefined || value === '') return '';

    const rawValue = typeof value === 'string' ? value.replace(/,/g, '') : value;

    const num = Number(rawValue);
    if (isNaN(num)) return value.toString();

    // Format using standard comma separators (e.g., 1,000,000)
    return num.toLocaleString('en-US');
  }
}
