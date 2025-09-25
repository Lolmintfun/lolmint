import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TokenPriceBannerComponent } from './token-price-banner.component';

describe('TokenPriceBannerComponent', () => {
  let component: TokenPriceBannerComponent;
  let fixture: ComponentFixture<TokenPriceBannerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TokenPriceBannerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TokenPriceBannerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
