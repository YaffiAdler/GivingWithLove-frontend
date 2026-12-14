import { lastPageIndex } from './server-paged-list';

describe('lastPageIndex', () => {
  it('is 0 for an empty list', () => {
    expect(lastPageIndex(0, 25)).toBe(0);
  });

  it('is 0 when everything fits on one page', () => {
    expect(lastPageIndex(4, 10)).toBe(0);
    expect(lastPageIndex(10, 10)).toBe(0);
  });

  it('counts a last partial page', () => {
    expect(lastPageIndex(11, 10)).toBe(1);
    expect(lastPageIndex(120, 25)).toBe(4);
  });
});
