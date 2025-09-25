import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HoldersDistributionComponent } from './holders-distribution.component';

describe('HoldersDistributionComponent', () => {
  let component: HoldersDistributionComponent;
  let fixture: ComponentFixture<HoldersDistributionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HoldersDistributionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HoldersDistributionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
