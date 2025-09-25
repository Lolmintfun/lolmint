import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeRevampComponent } from './home-revamp.component';

describe('HomeRevampComponent', () => {
  let component: HomeRevampComponent;
  let fixture: ComponentFixture<HomeRevampComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeRevampComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeRevampComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
