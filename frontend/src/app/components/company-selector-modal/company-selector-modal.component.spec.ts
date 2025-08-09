import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanySelectorModalComponent } from './company-selector-modal.component';

describe('CompanySelectorModalComponent', () => {
  let component: CompanySelectorModalComponent;
  let fixture: ComponentFixture<CompanySelectorModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanySelectorModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompanySelectorModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
