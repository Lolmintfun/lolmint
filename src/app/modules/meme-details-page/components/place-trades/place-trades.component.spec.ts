import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlaceTradesComponent } from './place-trades.component';

describe('PlaceTradesComponent', () => {
  let component: PlaceTradesComponent;
  let fixture: ComponentFixture<PlaceTradesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlaceTradesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlaceTradesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
