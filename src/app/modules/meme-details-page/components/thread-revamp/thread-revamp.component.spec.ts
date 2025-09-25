import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ThreadRevampComponent } from './thread-revamp.component';

describe('ThreadRevampComponent', () => {
  let component: ThreadRevampComponent;
  let fixture: ComponentFixture<ThreadRevampComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ThreadRevampComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ThreadRevampComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
