import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TokenBasicDetailsComponent } from './token-basic-details.component';

describe('TokenBasicDetailsComponent', () => {
  let component: TokenBasicDetailsComponent;
  let fixture: ComponentFixture<TokenBasicDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TokenBasicDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TokenBasicDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
