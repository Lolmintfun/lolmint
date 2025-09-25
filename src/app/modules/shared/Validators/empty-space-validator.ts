import { ValidatorFn, AbstractControl, ValidationErrors } from "@angular/forms";

/**
 * Nons whitespace validator
 * @returns whitespace validator 
 */
export function nonWhitespaceValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value || '';
      const isWhitespace = !value.trim();
      return isWhitespace ? { 'whitespace': true } : null;
    };
  }