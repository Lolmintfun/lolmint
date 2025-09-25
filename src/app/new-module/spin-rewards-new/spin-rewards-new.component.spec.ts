import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpinRewardsNewComponent } from './spin-rewards-new.component';

describe('SpinRewardsNewComponent', () => {
  let component: SpinRewardsNewComponent;
  let fixture: ComponentFixture<SpinRewardsNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpinRewardsNewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpinRewardsNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
