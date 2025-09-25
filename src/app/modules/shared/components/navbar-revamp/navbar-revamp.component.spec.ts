import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavbarRevampComponent } from './navbar-revamp.component';

describe('NavbarRevampComponent', () => {
  let component: NavbarRevampComponent;
  let fixture: ComponentFixture<NavbarRevampComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarRevampComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NavbarRevampComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
