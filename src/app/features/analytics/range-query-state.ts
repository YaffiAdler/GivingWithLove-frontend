import { computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { DateRange, sameDateRange, toIsoDate } from '../../shared/ui/date-range-filter/date-range';
import { rangeFromQueryParams, rangeLinkParams, rangeToQueryParams } from './range-query-params';

/**
 * The date range of an analytics page, kept in the URL query params, so it survives a refresh,
 * a shared link and the back button. The URL is the only source: `range` is read from it and
 * `setRange` writes to it. Must be created in an injection context.
 */
export function createRangeQueryState() {
  const route = inject(ActivatedRoute);
  const router = inject(Router);
  const today = toIsoDate(new Date());

  const queryParams = toSignal(route.queryParams, { requireSync: true });

  const range = computed(() => rangeFromQueryParams(queryParams(), today), {
    equal: sameDateRange,
  });

  return {
    range,
    /** Query params for links to other analytics pages, so they open on the same range. */
    linkParams: computed(() => rangeLinkParams(range())),

    /** Writes a new range to the URL; `extraParams` are merged in the same navigation. */
    setRange(newRange: DateRange, extraParams: Params = {}): void {
      router.navigate([], {
        relativeTo: route,
        queryParams: { ...rangeToQueryParams(newRange), ...extraParams },
        queryParamsHandling: 'merge',
      });
    },
  };
}
