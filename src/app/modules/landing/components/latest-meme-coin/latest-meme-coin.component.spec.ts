import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LatestMemeCoinComponent } from './latest-meme-coin.component';

describe('LatestMemeCoinComponent', () => {
  let component: LatestMemeCoinComponent;
  let fixture: ComponentFixture<LatestMemeCoinComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LatestMemeCoinComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LatestMemeCoinComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
