import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-footer-new',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './footer-new.component.html',
  styleUrl: './footer-new.component.css'
})
export class FooterNewComponent {
  protected twitter = environment.TWITTER;
  protected telegram = environment.TELEGRAM;
  protected tiktok = environment.TIKTOK
}
