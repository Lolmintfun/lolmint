import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TokenPriceBannerRevampComponent } from './token-price-banner-revamp.component';

describe('TokenPriceBannerRevampComponent', () => {
  let component: TokenPriceBannerRevampComponent;
  let fixture: ComponentFixture<TokenPriceBannerRevampComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TokenPriceBannerRevampComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TokenPriceBannerRevampComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
