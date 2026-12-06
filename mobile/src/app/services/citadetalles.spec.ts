import { TestBed } from '@angular/core/testing';

import { Citadetalles } from './citadetalles';

describe('Citadetalles', () => {
  let service: Citadetalles;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Citadetalles);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
