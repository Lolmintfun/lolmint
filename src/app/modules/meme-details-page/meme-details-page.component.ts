import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { FooterComponent } from "../shared/components/footer/footer.component";
import { ThreadComponent } from "../meme-details-page/components/thread/thread.component";
import { TradesComponent } from "../meme-details-page/components/trades/trades.component";
import { PlaceTradesComponent } from "../meme-details-page/components/place-trades/place-trades.component";
import { CommonModule } from '@angular/common';
import { TokenBasicDetailsComponent } from './components/token-basic-details/token-basic-details.component';
import { HoldersDistributionComponent } from "./components/holders-distribution/holders-distribution.component";
import { ThreadTradesEnum } from '../../enums/thread-trades-enum';
import { CommentModalComponent } from './components/comment-modal/comment-modal.component';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../auth/service/auth.service';
import { TokenService } from '../../services/token.service';
import { CandlestickChartComponent } from "../../candlestick-chart/candlestick-chart.component";
import { TokenBasicDetailsNewComponent } from './components/token-basic-details-new/token-basic-details-new.component';
import { ThreadRevampComponent } from './components/thread-revamp/thread-revamp.component';
import { TradesRevampComponent } from './components/trades-revamp/trades-revamp.component';
import { FooterRevampComponent } from '../shared/components/footer-revamp/footer-revamp.component';
import { DecimalCutPipe } from '../../pipes/decimal-cut.pipe';


@Component({
  selector: 'app-meme-details-page',
  standalone: true,
  imports: [FooterRevampComponent, TokenBasicDetailsNewComponent, ThreadRevampComponent, TradesRevampComponent, PlaceTradesComponent, CommonModule, HoldersDistributionComponent, CommentModalComponent, CandlestickChartComponent, DecimalCutPipe],
  templateUrl: './meme-details-page.component.html',
  styleUrls: ['./meme-details-page.component.css'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class MemeDetailsPageComponent {
  ThreadTradesEnum = ThreadTradesEnum;
  selectedTab1 = signal(ThreadTradesEnum.thread); 
  isModalOpen: boolean = false;
  tokenAddress: string = '';
  walletAddress: any;
  followers: boolean = false;
  tokenDetails: any[] = [];
  userId: string = '';
  size: string = '';
  boundingCurveValue: number = 0;
  totalBNB: number = 0;
  totalBNBinUSDT: number = 0;


  tabs = [
    { title: 'Thread', key: ThreadTradesEnum.thread },
    { title: 'Trades', key: ThreadTradesEnum.trades },
  ];
  token_address: string = '';

  constructor(private route: ActivatedRoute, 
    private toastr: ToastrService,
    private authService: AuthService, private tokenService: TokenService) {
    this.route.params.subscribe(params => {
      this.tokenAddress = params['id'];
    });
    this.walletAddress = localStorage.getItem('walletAddress');
  }

  ngOnInit(){
    this.authService.walletAddress$.subscribe(address => {
      this.walletAddress = address;  // Update the walletAddress variable
    });

    this.route.paramMap.subscribe(params => {
      this.token_address = params.get('id') || '';
    });

    this.tokenService.getToken(this.token_address, this.userId, this.followers, this.size).subscribe((response) => {
      this.tokenDetails = response;
      console.log('Token Details: in the meme coin', this.tokenDetails);
      this.boundingCurveValue = response.data.tokenDetails.bondingCurvePercentage;
       this.totalBNB = response.data.tokenDetails.totalBNB;
      this.totalBNBinUSDT = response.data.tokenDetails.totalBNBinUSDT;
      this.tokenService.setTokenData(this.tokenDetails);
    })
    this.scroolToTop()
  }

     /**
   * Gets progress percentage based on the bonding curve
   */
  get progressPercentage(): string {
    return `${(this.boundingCurveValue / 100) * 100}%`;
  }

  scroolToTop() {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }
  selectTab(tab: ThreadTradesEnum) {
    this.selectedTab1.set(tab);
  }

  openModal() {
    this.walletAddress = localStorage.getItem('walletAddress');
    if(!this.walletAddress){
      this.toastr.error("Please connect wallet")
      return;
    }
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }
}
