import { Params } from '@angular/router';
import { SortDirection } from '../../../models/paged-result.model';
import { VolunteerRankingSort } from '../../../models/stats.model';
import { DEFAULT_PAGE_SIZE, InitialListPage, ListSort, PAGE_SIZE_OPTIONS } from '../../../shared/paging/server-paged-list';

/** The columns the server can rank volunteers by. */
export const RANKING_SORT_COLUMNS: readonly VolunteerRankingSort[] = ['count', 'hours', 'lastDate'];

/** The server's own default order: most volunteerings first. */
export const DEFAULT_RANKING_SORT: ListSort<VolunteerRankingSort> = {
  active: 'count',
  direction: 'desc',
};

const SORT_DIRECTIONS: readonly SortDirection[] = ['asc', 'desc'];

export interface RankingListState {
  page: InitialListPage;
  sort: ListSort<VolunteerRankingSort>;
}

/**
 * Reads the page and the sort from the URL. Each value that the server would not accept falls
 * back to its default on its own, so one bad value does not reset the others.
 */
export function rankingStateFromQueryParams(params: Params): RankingListState {
  const page = positiveInteger(params['page']) ?? 1;
  const pageSize = positiveInteger(params['pageSize']);
  const sort = RANKING_SORT_COLUMNS.find((column) => column === params['sort']);
  const direction = SORT_DIRECTIONS.find((value) => value === params['direction']);

  return {
    page: {
      pageIndex: page - 1,
      pageSize: pageSize !== null && PAGE_SIZE_OPTIONS.includes(pageSize) ? pageSize : DEFAULT_PAGE_SIZE,
    },
    sort:
      sort === undefined
        ? DEFAULT_RANKING_SORT
        : { active: sort, direction: direction ?? DEFAULT_RANKING_SORT.direction },
  };
}

/**
 * The query params of the list state. Default values are `null`, so merging them into the URL
 * removes them and the plain address keeps meaning "first page, server order".
 */
export function rankingStateToQueryParams(
  pageIndex: number,
  pageSize: number,
  sort: ListSort<VolunteerRankingSort> | null,
): Params {
  const effectiveSort = sort ?? DEFAULT_RANKING_SORT;
  const isDefaultSort =
    effectiveSort.active === DEFAULT_RANKING_SORT.active &&
    effectiveSort.direction === DEFAULT_RANKING_SORT.direction;
  return {
    page: pageIndex > 0 ? pageIndex + 1 : null,
    pageSize: pageSize !== DEFAULT_PAGE_SIZE ? pageSize : null,
    sort: isDefaultSort ? null : effectiveSort.active,
    direction: isDefaultSort ? null : effectiveSort.direction,
  };
}

function positiveInteger(value: unknown): number | null {
  return typeof value === 'string' && /^[1-9]\d{0,6}$/.test(value) ? Number(value) : null;
}
