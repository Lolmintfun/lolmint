import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'firstSixLetters',
  standalone: true
})
export class FirstSixLettersPipe implements PipeTransform {

  transform(value: string): string {
    if (value && value.length > 6) {
      return value.slice(0, 6); // Return the first 6 letters
    }
    return value; // If the string is less than 6 characters, return it as is
  }
}
