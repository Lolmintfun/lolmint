import { Component } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer-revamp',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './footer-revamp.component.html',
  styleUrl: './footer-revamp.component.css'
})
export class FooterRevampComponent {
  protected twitter = environment.TWITTER;
  protected telegram = environment.TELEGRAM;
  protected tiktok = environment.TIKTOK

}
