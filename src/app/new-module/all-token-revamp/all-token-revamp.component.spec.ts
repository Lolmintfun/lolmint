import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AllTokenRevampComponent } from './all-token-revamp.component';

describe('AllTokenRevampComponent', () => {
  let component: AllTokenRevampComponent;
  let fixture: ComponentFixture<AllTokenRevampComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllTokenRevampComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AllTokenRevampComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
