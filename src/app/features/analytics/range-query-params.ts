import { Params } from '@angular/router';
import { DateRange, normalizeDateRange, validateDateRange } from '../../shared/ui/date-range-filter/date-range';

/** Query parameter names of the date range, shared by every analytics page. */
export const RANGE_QUERY_PARAMS = { from: 'from', to: 'to' } as const;

/**
 * Reads the range from the URL with the same rules as the filter. A value that breaks any rule
 * (bad date, later than today, too long...) gives the default "all dates", so a hand-edited or
 * outdated link still opens a working page instead of a 400 from the server.
 */
export function rangeFromQueryParams(params: Params, today: string): DateRange {
  const range = normalizeDateRange({
    from: singleValue(params[RANGE_QUERY_PARAMS.from]),
    to: singleValue(params[RANGE_QUERY_PARAMS.to]),
  });
  return validateDateRange(range, today) === null ? range : {};
}

/**
 * The query params of a range. An open side is `null`, so merging the result into the current URL
 * removes a bound that was there before.
 */
export function rangeToQueryParams(range: DateRange): Record<'from' | 'to', string | null> {
  return {
    [RANGE_QUERY_PARAMS.from]: range.from || null,
    [RANGE_QUERY_PARAMS.to]: range.to || null,
  };
}

/**
 * The range as the query params of a link: only the bounds that are set, so links on the
 * "all dates" range stay clean.
 */
export function rangeLinkParams(range: DateRange): Params {
  return normalizeDateRange(range);
}

/** A repeated parameter (`?from=a&from=b`) is not a valid range bound. */
function singleValue(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}
