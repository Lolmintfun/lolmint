import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopMemeCoinComponent } from './top-meme-coin.component';

describe('TopMemeCoinComponent', () => {
  let component: TopMemeCoinComponent;
  let fixture: ComponentFixture<TopMemeCoinComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TopMemeCoinComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TopMemeCoinComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
