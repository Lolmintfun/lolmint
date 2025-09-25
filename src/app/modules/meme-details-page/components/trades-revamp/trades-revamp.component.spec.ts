import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TradesRevampComponent } from './trades-revamp.component';

describe('TradesRevampComponent', () => {
  let component: TradesRevampComponent;
  let fixture: ComponentFixture<TradesRevampComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TradesRevampComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TradesRevampComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
