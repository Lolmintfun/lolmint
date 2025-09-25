import {Validators } from '@angular/forms';

export class validators {
  static telegramValidators = [Validators.pattern(/^https:\/\/(www\.)?t\.me\/(\+)?[A-Za-z0-9_]+$/)];
  static twitterValidators = [Validators.pattern(/^https:\/\/(www\.)?(twitter\.com|x\.com)\/[A-Za-z0-9_]{1,15}$/)];
  static mailValidators = [Validators.email];
}
