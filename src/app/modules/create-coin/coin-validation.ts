import {  AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

export class CoinValidators {
  static profileImage = [Validators.required]
  static usernameValidators = [Validators.required, Validators.maxLength(20)];
  static telegramValidators = [
    // Validators.pattern(/^(https?:\/\/)?(www\.)?(t\.me\/|telegram\.me\/)[\w\-]+$/)
  ];
  static tickerValidators = [Validators.required, Validators.maxLength(10)];
  static twitterValidators = [
    // Validators.pattern(/^https?:\/\/(www\.)?twitter\.com\/[A-Za-z0-9_]{1,15}$/)
  ];
  static descriptionValidators = [Validators.required];
}
