import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class InputvalidationService {

  /**
   * Restricts the input to numbers only.
   */
  restrictToNumbers(event: KeyboardEvent, inputValue?: any): void {
    const allowedKeys = ['Backspace', 'ArrowLeft', 'ArrowRight', 'Tab', 'Delete']; // Allow control/navigation keys
    const isNumber = /^[0-9]$/.test(event.key); // Check if the key is a number
    const isDecimalPoint = event.key === '.'; // Check if the key is a decimal point
  
    // Allow the first decimal point, but prevent entering more than one
    if (isDecimalPoint && inputValue.includes('.')) {
      event.preventDefault();
      return;
    }
  
    // Allow only numbers, control keys, or a single decimal point
    if (!isNumber && !allowedKeys.includes(event.key) && !isDecimalPoint) {
      event.preventDefault(); // Block invalid input
    }
  }
  /**
   * Restricts the input to numbers only and allows a single decimal point.
   * Useful for inputs that should only accept numbers and one decimal point.
   * @param event The KeyboardEvent.
   */
  restrictToNumbersOnly(event: KeyboardEvent): void {
    const allowedKeys = ['Backspace', 'ArrowLeft', 'ArrowRight', 'Tab', 'Delete'];
    const isNumber = /^[0-9]$/.test(event.key);
    const isDecimalPoint = event.key === '.';

    const inputElement = event.target as HTMLInputElement;
    const currentValue = inputElement.value;

    // Allow only one decimal point
    if (isDecimalPoint && currentValue.includes('.')) {
        event.preventDefault();
        return;
    }

   
    // Split the current value into integer and decimal parts
    const [integerPart, decimalPart] = currentValue.split('.');

    // Prevent entering more than 7 digits before the decimal, but allow the decimal point
    if (integerPart && integerPart.length >= 7 && !allowedKeys.includes(event.key)) {
        event.preventDefault();
        return;
    }

    // Prevent entering more than 9 digits after the decimal
    if (decimalPart && decimalPart.length >= 9 && !allowedKeys.includes(event.key)) {
        event.preventDefault();
        return;
    }

    // Allow only numbers, control keys, or a single decimal point
    if (!isNumber && !allowedKeys.includes(event.key) && !isDecimalPoint) {
        event.preventDefault();
    }

  }

  
  /**
   * Restricts the input to numbers only and allows a nine decimal point and seven whole number.
   * @param event 
   * @param value 
   * @returns  
   */
  restrictionToNumbers(event: KeyboardEvent, value: string) {
    const inputChar = event.key;
    
    // Allow navigation keys
    if (['Backspace', 'ArrowLeft', 'ArrowRight', 'Delete'].includes(inputChar)) {
      return;
    }
  
    // Allow only numbers and one decimal point
    if (!/[\d.]/.test(inputChar)) {
      event.preventDefault();
      return;
    }
  
    // Prevent multiple decimal points
    if (inputChar === '.' && value.includes('.')) {
      event.preventDefault();
      return;
    }
  
    const parts = value.split('.');
    const integerPart = parts[0] || '';
    const decimalPart = parts[1] || '';
  
    // Restrict integer part to 7 digits
    if (parts.length === 1 && integerPart.length >= 7 && inputChar !== '.') {
      event.preventDefault();
      return;
    }
  
    // Restrict decimal part to 9 digits
    if (parts.length === 2 && decimalPart.length >= 9) {
      event.preventDefault();
    }
  }
 

restrictToSellNumbersOnly(event: KeyboardEvent): void {
  const allowedKeys = ['Backspace', 'ArrowLeft', 'ArrowRight', 'Tab', 'Delete'];
  const isNumber = /^[0-9]$/.test(event.key);
  const isDecimalPoint = event.key === '.';

  const inputElement = event.target as HTMLInputElement;
  let currentValue = inputElement.value;

  // Ensure integer and decimal parts are properly defined
  let [integerPart, decimalPart] = currentValue.split('.') || [];

  integerPart = integerPart || '';
  decimalPart = decimalPart || '';

  // Allow control keys
  if (allowedKeys.includes(event.key)) {
    return;
  }

  // Prevent multiple decimal points
  if (isDecimalPoint && currentValue.includes('.')) {
    event.preventDefault();
    return;
  }

  // Allow entering a decimal point if it hasn't been added yet and there are up to 10 whole numbers
  if (isDecimalPoint && integerPart.length > 0 && integerPart.length <= 10) {
    return;
  }

  // Restrict whole number part to max 10 digits
  if (!currentValue.includes('.') && integerPart.length >= 10 && isNumber) {
    event.preventDefault();
    return;
  }

  // Restrict numbers after decimal to max 6 digits
  if (currentValue.includes('.') && decimalPart.length >= 6 && isNumber) {
    event.preventDefault();
    return;
  }

  // Block any non-number keys (except decimal and control keys)
  if (!isNumber && !isDecimalPoint) {
    event.preventDefault();
  }
}
}