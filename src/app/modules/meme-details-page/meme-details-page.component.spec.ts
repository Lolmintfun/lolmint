import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MemeDetailsPageComponent } from './meme-details-page.component';

describe('MemeDetailsPageComponent', () => {
  let component: MemeDetailsPageComponent;
  let fixture: ComponentFixture<MemeDetailsPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemeDetailsPageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MemeDetailsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
