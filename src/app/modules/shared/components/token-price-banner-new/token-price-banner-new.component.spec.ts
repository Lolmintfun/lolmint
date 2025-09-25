import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TokenPriceBannerNewComponent } from './token-price-banner-new.component';

describe('TokenPriceBannerNewComponent', () => {
  let component: TokenPriceBannerNewComponent;
  let fixture: ComponentFixture<TokenPriceBannerNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TokenPriceBannerNewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TokenPriceBannerNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
