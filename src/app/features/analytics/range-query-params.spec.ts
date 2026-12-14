import { rangeFromQueryParams, rangeLinkParams, rangeToQueryParams } from './range-query-params';

describe('range query params', () => {
  const today = '2026-11-29';

  describe('rangeFromQueryParams', () => {
    it('reads a closed range', () => {
      expect(rangeFromQueryParams({ from: '2026-03-01', to: '2026-05-31' }, today)).toEqual({
        from: '2026-03-01',
        to: '2026-05-31',
      });
    });

    it('reads an open range', () => {
      expect(rangeFromQueryParams({ from: '2026-03-01' }, today)).toEqual({ from: '2026-03-01' });
      expect(rangeFromQueryParams({ to: '2026-05-31' }, today)).toEqual({ to: '2026-05-31' });
    });

    it('gives "all dates" without params or with empty values', () => {
      expect(rangeFromQueryParams({}, today)).toEqual({});
      expect(rangeFromQueryParams({ from: '', to: '' }, today)).toEqual({});
    });

    it('ignores unrelated params', () => {
      expect(rangeFromQueryParams({ page: '2', from: '2026-01-01' }, today)).toEqual({
        from: '2026-01-01',
      });
    });

    it('falls back to "all dates" for a value that is not a date', () => {
      expect(rangeFromQueryParams({ from: 'yesterday' }, today)).toEqual({});
      expect(rangeFromQueryParams({ from: '2026-02-30' }, today)).toEqual({});
      expect(rangeFromQueryParams({ from: '2026-03-01', to: '31/05/2026' }, today)).toEqual({});
    });

    it('falls back to "all dates" when the range breaks a rule', () => {
      expect(rangeFromQueryParams({ to: '2026-11-30' }, today)).toEqual({});
      expect(rangeFromQueryParams({ from: '2026-12-01' }, today)).toEqual({});
      expect(rangeFromQueryParams({ from: '2026-05-01', to: '2026-03-01' }, today)).toEqual({});
      expect(rangeFromQueryParams({ from: '2015-01-01', to: '2026-01-01' }, today)).toEqual({});
    });

    it('accepts the longest allowed range (120 calendar months)', () => {
      expect(rangeFromQueryParams({ from: '2016-01-01', to: '2025-12-31' }, today)).toEqual({
        from: '2016-01-01',
        to: '2025-12-31',
      });
    });

    it('rejects a repeated parameter', () => {
      expect(rangeFromQueryParams({ from: ['2026-01-01', '2026-02-01'] }, today)).toEqual({});
    });
  });

  describe('rangeToQueryParams', () => {
    it('sets both bounds', () => {
      expect(rangeToQueryParams({ from: '2026-01-01', to: '2026-02-01' })).toEqual({
        from: '2026-01-01',
        to: '2026-02-01',
      });
    });

    it('uses null for an open side, so merging removes it from the URL', () => {
      expect(rangeToQueryParams({ from: '2026-01-01' })).toEqual({ from: '2026-01-01', to: null });
      expect(rangeToQueryParams({})).toEqual({ from: null, to: null });
    });
  });

  describe('rangeLinkParams', () => {
    it('keeps only the bounds that are set', () => {
      expect(rangeLinkParams({ from: '2026-01-01', to: '' })).toEqual({ from: '2026-01-01' });
      expect(rangeLinkParams({})).toEqual({});
    });
  });
});
