import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TokenBasicDetailsNewComponent } from './token-basic-details-new.component';

describe('TokenBasicDetailsNewComponent', () => {
  let component: TokenBasicDetailsNewComponent;
  let fixture: ComponentFixture<TokenBasicDetailsNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TokenBasicDetailsNewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TokenBasicDetailsNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
