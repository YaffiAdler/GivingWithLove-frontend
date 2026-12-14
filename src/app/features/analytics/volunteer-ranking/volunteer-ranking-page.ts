import { DatePipe } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { StatsApiService } from '../../../core/api/stats-api.service';
import { VolunteerRankingRow, VolunteerRankingSort } from '../../../models/stats.model';
import { toListSort } from '../../../shared/paging/list-sort';
import { createServerPagedList } from '../../../shared/paging/server-paged-list';
import { DecimalNumberPipe } from '../../../shared/pipes/decimal-number.pipe';
import { PersonNamePipe } from '../../../shared/pipes/person-name.pipe';
import { DateRange } from '../../../shared/ui/date-range-filter/date-range';
import { DateRangeFilter } from '../../../shared/ui/date-range-filter/date-range-filter';
import { EmptyState } from '../../../shared/ui/empty-state';
import { ErrorState } from '../../../shared/ui/error-state';
import { Loading } from '../../../shared/ui/loading';
import { openVolunteerDetails } from '../../volunteers/volunteer-details/open-volunteer-details';
import { ANALYTICS_OVERVIEW_LINK } from '../analytics-links';
import { createRangeQueryState } from '../range-query-state';
import {
  RANKING_SORT_COLUMNS,
  rankingStateFromQueryParams,
  rankingStateToQueryParams,
} from './ranking-query-params';

/**
 * Volunteers ranked by their activity in a date range, paged and sorted on the server.
 * The range, the page and the sort are kept in the URL, so a refresh opens the same view.
 */
@Component({
  selector: 'app-volunteer-ranking-page',
  imports: [
    DatePipe,
    RouterLink,
    MatPaginatorModule,
    MatSortModule,
    Loading,
    ErrorState,
    EmptyState,
    DateRangeFilter,
    PersonNamePipe,
    DecimalNumberPipe,
  ],
  templateUrl: './volunteer-ranking-page.html',
  styleUrls: ['../analytics-page.scss', './volunteer-ranking-page.scss'],
})
export class VolunteerRankingPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly statsApi = inject(StatsApiService);

  readonly rangeState = createRangeQueryState();
  readonly overviewLink = ANALYTICS_OVERVIEW_LINK;

  /** Read once: afterwards the list owns the page and the sort, and writes them back to the URL. */
  private readonly initialState = rankingStateFromQueryParams(this.route.snapshot.queryParams);
  readonly initialSort = this.initialState.sort;

  readonly ranking = createServerPagedList<VolunteerRankingRow, VolunteerRankingSort, DateRange>({
    initialSort: this.initialState.sort,
    initialPage: this.initialState.page,
    filter: this.rangeState.range,
    load: (query, range) =>
      this.statsApi.volunteers({
        page: query.page,
        pageSize: query.pageSize,
        sort: query.sort,
        direction: query.direction,
        from: range.from,
        to: range.to,
      }),
  });

  constructor() {
    // Paging and sorting replace the history entry, so Back leaves the page instead of
    // stepping through every page that was viewed.
    effect(() => {
      const queryParams = rankingStateToQueryParams(
        this.ranking.pageIndex(),
        this.ranking.pageSize(),
        this.ranking.sort(),
      );
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams,
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    });
  }

  changeSort(sort: Sort) {
    this.ranking.changeSort(toListSort(sort, RANKING_SORT_COLUMNS));
  }

  openVolunteer(row: VolunteerRankingRow) {
    openVolunteerDetails(this.dialog, row.volunteerCode);
  }
}
