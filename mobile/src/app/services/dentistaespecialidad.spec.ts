import { TestBed } from '@angular/core/testing';

import { Dentistaespecialidad } from './dentistaespecialidad';

describe('Dentistaespecialidad', () => {
  let service: Dentistaespecialidad;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Dentistaespecialidad);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
