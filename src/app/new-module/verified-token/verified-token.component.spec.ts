import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerifiedTokenComponent } from './verified-token.component';

describe('VerifiedTokenComponent', () => {
  let component: VerifiedTokenComponent;
  let fixture: ComponentFixture<VerifiedTokenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VerifiedTokenComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VerifiedTokenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
