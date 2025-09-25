import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrendingTokenComponent } from './trending-token.component';

describe('TrendingTokenComponent', () => {
  let component: TrendingTokenComponent;
  let fixture: ComponentFixture<TrendingTokenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrendingTokenComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TrendingTokenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
