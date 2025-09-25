import { Component, OnInit } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ReactiveFormsModule,
} from '@angular/forms';
import {  CommonModule, NgFor } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { TokenService } from '../../services/token.service';
import { SharedDataService } from '../../services/shared-data.service';
import { environment } from '../../../environments/environment';
import { ReferralUser } from '../../interfaces/common.interface';


@Component({
  selector: 'app-referral',
  standalone: true,
  templateUrl: './referral.component.html',
  styleUrls: ['./referral.component.css'],
  imports: [ReactiveFormsModule, NgFor, CommonModule],
})
export class ReferralComponent implements OnInit {
   referralLink: string | null = '';
  baseUrl = environment.PROJECT_BASE_URL;
  allUsers: ReferralUser[] = [];

  constructor(
    private toastr: ToastrService,
    private tokenService: TokenService,
    private shardDataService: SharedDataService
  ) {}

  ngOnInit(): void {
    this.referralLink = localStorage.getItem('referralCode');
    this.tokenService.getReferralList().subscribe({
      next: (res: { data: { docs: ReferralUser[] } }) => {
        console.log("referral list", res);
        this.allUsers = Array.isArray(res.data.docs) ? res.data.docs : [];
      },
      error: (error: any) => {
        console.log("error come referral list", error);
        this.allUsers = [];
      }
    });
  }

  get uniqueReferralUsers(): ReferralUser[] {
    const seen = new Set<string>();
    return this.allUsers.filter((user) => {
      if (seen.has(user.wallet)) return false;
      seen.add(user.wallet);
      return true;
    });
  }

  copyReferralLink() {
    const fullReferralLink = `${this.baseUrl}?ref=${this.referralLink}`;
    navigator.clipboard.writeText(fullReferralLink).then(() => {
      this.toastr.success('Referral link copied successfully');
    }).catch(err => {
      console.error('Failed to copy referral link: ', err);
    });
  }
}