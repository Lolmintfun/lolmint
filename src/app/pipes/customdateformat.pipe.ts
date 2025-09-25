import { formatDate } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';
import { formatDistanceToNowStrict } from 'date-fns';

@Pipe({
  name: 'customdateformat',
  standalone: true
})
export class CustomdateformatPipe implements PipeTransform {

  transform(value: any, isSwitchFormat: boolean): string {
    const tradeDate = new Date(value); // Convert the value to Date

    // Check if the date is valid
    if (isNaN(tradeDate.getTime())) {
      return 'Invalid Date'; // Return an invalid date message
    }

    // If isSwitchFormat is false, show relative time (e.g., "5m ago")
    if (!isSwitchFormat) {
      const formatted = formatDistanceToNowStrict(tradeDate);
      const [value, unit] = formatted.split(' ');
      if (unit.startsWith('second')) {
        return `${value}s ago`;
      } else if (unit.startsWith('minute')) {
        return `${value}m ago`;
      } else if (unit.startsWith('hour')) {
        return `${value}h ago`;
      } else {
        return `${formatted} ago`; // Default fallback for days and beyond
      }
    } else {
      // If isSwitchFormat is true, show full date format (e.g., "Oct 14, 2024, 12:45:30 PM")
      return formatDate(tradeDate, 'MMM d  hh:mm:ss a', 'en-US');
    }
  }
}
