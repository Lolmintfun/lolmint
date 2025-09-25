import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpinRewardsComponent } from './spin-rewards.component';

describe('SpinRewardsComponent', () => {
  let component: SpinRewardsComponent;
  let fixture: ComponentFixture<SpinRewardsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpinRewardsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpinRewardsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
