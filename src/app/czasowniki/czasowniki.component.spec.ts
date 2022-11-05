import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CzasownikiComponent } from './czasowniki.component';

describe('CzasownikiComponent', () => {
  let component: CzasownikiComponent;
  let fixture: ComponentFixture<CzasownikiComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CzasownikiComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CzasownikiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
