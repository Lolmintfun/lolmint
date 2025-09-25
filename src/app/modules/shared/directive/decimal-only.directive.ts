import { Directive, HostListener } from '@angular/core';

@Directive({
  selector: '[appDecimalOnly]',
  standalone: true,
})
export class DecimalOnlyDirective {

  private regex: RegExp = new RegExp(/^\d*\.?\d{0,}$/g);

  @HostListener('input', ['$event'])
  onInput(event: InputEvent): void {
    const input = event.target as HTMLInputElement;
    const originalValue = input.value;

    // Remove all characters except digits and one dot
    let filteredValue = originalValue
      .replace(/[^0-9.]/g, '') // remove non-numeric and non-dot
      .replace(/(\..*?)\..*/g, '$1'); // allow only one dot

    // Prevent multiple dots at start
    if (filteredValue.startsWith('.')) {
      filteredValue = '0' + filteredValue;
    }

    // Set back the cleaned value if changed
    if (filteredValue !== originalValue) {
      input.value = filteredValue;
      const evt = new Event('input', { bubbles: true });
      input.dispatchEvent(evt); // Notify Angular of value change
    }
  }
}
