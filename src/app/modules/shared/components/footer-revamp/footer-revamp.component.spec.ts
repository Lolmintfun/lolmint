import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FooterRevampComponent } from './footer-revamp.component';

describe('FooterRevampComponent', () => {
  let component: FooterRevampComponent;
  let fixture: ComponentFixture<FooterRevampComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FooterRevampComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FooterRevampComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
