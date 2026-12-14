import { computed, linkedSignal, Signal, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';
import { catchError, debounceTime, distinctUntilChanged, map, Observable, of, switchMap, tap } from 'rxjs';
import { PagedResult, SortDirection } from '../../models/paged-result.model';
import { SEARCH_DEBOUNCE_MS } from './search-debounce';

export const DEFAULT_PAGE_SIZE = 25;
export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

/** A sort chosen in the table header: a column and a direction. */
export interface ListSort<TSort extends string> {
  active: TSort;
  direction: SortDirection;
}

/** Without `sort` and `direction` the server applies its own default order. */
export interface ServerPageQuery<TSort extends string> {
  page: number;
  pageSize: number;
  sort?: TSort;
  direction?: SortDirection;
  search: string;
}

/** Where a list opens, e.g. restored from the URL. pageIndex is 0-based, as in mat-paginator. */
export interface InitialListPage {
  pageIndex: number;
  pageSize: number;
}

const NO_FILTER = signal(undefined).asReadonly();

/**
 * State of a list that is paged, sorted and searched on the server.
 * A new query cancels the request still in flight (switchMap), and the search box is debounced.
 * An optional `filter` (e.g. a date range) is passed to `load`; a new filter returns to the first page.
 * Must be created in an injection context (a field initializer or constructor).
 */
export function createServerPagedList<TItem, TSort extends string, TFilter = undefined>(config: {
  initialSort: ListSort<TSort> | null;
  initialPage?: InitialListPage;
  filter?: Signal<TFilter>;
  load: (query: ServerPageQuery<TSort>, filter: TFilter) => Observable<PagedResult<TItem>>;
}) {
  const filter = config.filter ?? (NO_FILTER as Signal<TFilter>);
  const searchControl = new FormControl('', { nonNullable: true });
  // Starts on the initial page; every later filter change resets it to the first page.
  const pageIndex = linkedSignal<TFilter, number>({
    source: filter,
    computation: (_filter, previous) =>
      previous === undefined ? (config.initialPage?.pageIndex ?? 0) : 0,
  });
  const pageSize = signal(config.initialPage?.pageSize ?? DEFAULT_PAGE_SIZE);
  const sort = signal<ListSort<TSort> | null>(config.initialSort);
  const search = signal('');
  const reloadCount = signal(0);
  const loading = signal(false);
  const failed = signal(false);

  searchControl.valueChanges
    .pipe(
      debounceTime(SEARCH_DEBOUNCE_MS),
      map((text) => text.trim()),
      distinctUntilChanged(),
      takeUntilDestroyed(),
    )
    .subscribe((text) => {
      pageIndex.set(0);
      search.set(text);
    });

  const query = computed<{ page: ServerPageQuery<TSort>; filter: TFilter }>(() => {
    // Read only to re-run the query when reload() is called.
    reloadCount();
    const currentSort = sort();
    return {
      page: {
        page: pageIndex() + 1,
        pageSize: pageSize(),
        sort: currentSort?.active,
        direction: currentSort?.direction,
        search: search(),
      },
      filter: filter(),
    };
  });

  const result = toSignal(
    toObservable(query).pipe(
      tap(() => {
        loading.set(true);
        failed.set(false);
      }),
      switchMap((current) =>
        config.load(current.page, current.filter).pipe(
          // The error interceptor already told the user; here the list only switches to its error state.
          catchError(() => {
            failed.set(true);
            return of(null);
          }),
        ),
      ),
      tap((page) => {
        // A page past the end (an old link, or rows gone since) moves to the last page; that one
        // query is the only extra request, and the list stays in its loading state meanwhile.
        const lastPage = lastPageIndex(page?.totalCount ?? 0, pageSize());
        if (page && page.items.length === 0 && pageIndex() > lastPage) {
          pageIndex.set(lastPage);
          return;
        }
        loading.set(false);
      }),
    ),
    { initialValue: null },
  );

  return {
    searchControl,
    pageIndex: pageIndex.asReadonly(),
    pageSize: pageSize.asReadonly(),
    sort: sort.asReadonly(),
    loading: loading.asReadonly(),
    failed: failed.asReadonly(),
    items: computed(() => result()?.items ?? []),
    totalCount: computed(() => result()?.totalCount ?? 0),
    pageSizeOptions: PAGE_SIZE_OPTIONS,

    changePage(event: PageEvent): void {
      pageIndex.set(event.pageIndex);
      pageSize.set(event.pageSize);
    },

    /** `null` clears the sort, so the server's default order applies. */
    changeSort(newSort: ListSort<TSort> | null): void {
      pageIndex.set(0);
      sort.set(newSort);
    },

    reload(): void {
      reloadCount.update((count) => count + 1);
    },
  };
}

/** The 0-based index of the last page; 0 for an empty list. */
export function lastPageIndex(totalCount: number, pageSize: number): number {
  return Math.max(0, Math.ceil(totalCount / pageSize) - 1);
}
