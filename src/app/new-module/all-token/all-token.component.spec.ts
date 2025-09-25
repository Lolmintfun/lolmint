import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AllTokenComponent } from './all-token.component';

describe('AllTokenComponent', () => {
  let component: AllTokenComponent;
  let fixture: ComponentFixture<AllTokenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllTokenComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AllTokenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
