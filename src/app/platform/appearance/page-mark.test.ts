import { afterEach, describe, expect, it } from 'vitest';
import { markPage } from './page-mark.ts';

describe('la marca de la página en <html>', () => {
  afterEach(() => delete document.documentElement.dataset.probe);

  it('la pone con su valor y la saca sin valor', () => {
    markPage('probe', 'on');
    expect(document.documentElement.getAttribute('data-probe')).toBe('on');
    markPage('probe', undefined);
    expect(document.documentElement.hasAttribute('data-probe')).toBe(false);
  });
});
