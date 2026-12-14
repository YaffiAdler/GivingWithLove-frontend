import {
  DEFAULT_RANKING_SORT,
  rankingStateFromQueryParams,
  rankingStateToQueryParams,
} from './ranking-query-params';

describe('ranking query params', () => {
  describe('rankingStateFromQueryParams', () => {
    it('gives the first page and the server order without params', () => {
      expect(rankingStateFromQueryParams({})).toEqual({
        page: { pageIndex: 0, pageSize: 25 },
        sort: DEFAULT_RANKING_SORT,
      });
    });

    it('reads page, page size, sort and direction', () => {
      expect(
        rankingStateFromQueryParams({ page: '3', pageSize: '50', sort: 'hours', direction: 'asc' }),
      ).toEqual({
        page: { pageIndex: 2, pageSize: 50 },
        sort: { active: 'hours', direction: 'asc' },
      });
    });

    it('uses descending when only the sort column is given', () => {
      expect(rankingStateFromQueryParams({ sort: 'lastDate' }).sort).toEqual({
        active: 'lastDate',
        direction: 'desc',
      });
    });

    it('falls back per value, keeping the valid ones', () => {
      const state = rankingStateFromQueryParams({
        page: '0',
        pageSize: '30',
        sort: 'name',
        direction: 'up',
      });
      expect(state).toEqual({ page: { pageIndex: 0, pageSize: 25 }, sort: DEFAULT_RANKING_SORT });

      expect(rankingStateFromQueryParams({ page: 'x', pageSize: '100' }).page).toEqual({
        pageIndex: 0,
        pageSize: 100,
      });
      expect(rankingStateFromQueryParams({ page: '2.5' }).page.pageIndex).toBe(0);
      expect(rankingStateFromQueryParams({ page: '-2' }).page.pageIndex).toBe(0);
    });
  });

  describe('rankingStateToQueryParams', () => {
    it('removes default values from the URL', () => {
      expect(rankingStateToQueryParams(0, 25, DEFAULT_RANKING_SORT)).toEqual({
        page: null,
        pageSize: null,
        sort: null,
        direction: null,
      });
      expect(rankingStateToQueryParams(0, 25, null)).toEqual({
        page: null,
        pageSize: null,
        sort: null,
        direction: null,
      });
    });

    it('writes the page as 1-based, with the size and the sort', () => {
      expect(rankingStateToQueryParams(1, 50, { active: 'hours', direction: 'asc' })).toEqual({
        page: 2,
        pageSize: 50,
        sort: 'hours',
        direction: 'asc',
      });
    });

    it('writes both sort and direction when only the direction differs from the default', () => {
      expect(rankingStateToQueryParams(0, 25, { active: 'count', direction: 'asc' })).toEqual({
        page: null,
        pageSize: null,
        sort: 'count',
        direction: 'asc',
      });
    });

    it('round-trips through the parser', () => {
      const params = rankingStateToQueryParams(4, 10, { active: 'lastDate', direction: 'asc' });
      const asUrl = Object.fromEntries(
        Object.entries(params).map(([key, value]) => [key, String(value)]),
      );
      expect(rankingStateFromQueryParams(asUrl)).toEqual({
        page: { pageIndex: 4, pageSize: 10 },
        sort: { active: 'lastDate', direction: 'asc' },
      });
    });
  });
});
