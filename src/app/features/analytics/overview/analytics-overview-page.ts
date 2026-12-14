import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { StatsApiService } from '../../../core/api/stats-api.service';
import { SessionService } from '../../../core/auth/session.service';
import { OverviewStats } from '../../../models/stats.model';
import {
  barChartOptions,
  horizontalBarChartOptions,
  LIGHT_CHART_THEME,
  monthlyLineChartOptions,
  provideAppCharts,
  withBarClick,
} from '../../../shared/charts/chart-theme';
import { toMonthlyLineData, toNamedBarData } from '../../../shared/charts/stats-chart-data';
import { downloadTextFile } from '../../../shared/export/download-file';
import { DateRangeFilter } from '../../../shared/ui/date-range-filter/date-range-filter';
import { EmptyState } from '../../../shared/ui/empty-state';
import { ErrorState } from '../../../shared/ui/error-state';
import { KpiCard } from '../../../shared/ui/kpi-card';
import { Loading } from '../../../shared/ui/loading';
import { projectStatsLink, VOLUNTEER_RANKING_LINK } from '../analytics-links';
import { createProjectTreeResource } from '../project-tree';
import { createRangeQueryState } from '../range-query-state';
import { buildOverviewCsv } from './overview-csv';

const CSV_MIME_TYPE = 'text/csv;charset=utf-8';

/** The organization's activity in a date range, with a drill-down into each department. */
@Component({
  selector: 'app-analytics-overview-page',
  imports: [
    RouterLink,
    BaseChartDirective,
    Loading,
    ErrorState,
    EmptyState,
    KpiCard,
    DateRangeFilter,
  ],
  providers: [provideAppCharts(LIGHT_CHART_THEME)],
  templateUrl: './analytics-overview-page.html',
  styleUrls: ['../analytics-page.scss', './analytics-overview-page.scss'],
})
export class AnalyticsOverviewPage {
  private readonly statsApi = inject(StatsApiService);
  private readonly router = inject(Router);

  readonly rangeState = createRangeQueryState();
  /** The ranking shows volunteers' names, so guests do not get a link to it (owner's decision). */
  readonly isLoggedIn = inject(SessionService).isVolunteerLoggedIn;
  readonly rankingLink = VOLUNTEER_RANKING_LINK;
  readonly projectLink = projectStatsLink;

  /** One request per range; a new range cancels the request still in flight. */
  readonly stats = rxResource({
    params: () => this.rangeState.range(),
    stream: ({ params }) => this.statsApi.overview(params),
  });

  readonly departments = createProjectTreeResource();

  /** The loaded stats, or null while loading or after an error (reading value() then throws). */
  readonly loadedStats = computed<OverviewStats | null>(() =>
    this.stats.hasValue() ? this.stats.value() : null,
  );

  readonly monthsChart = computed(() => toMonthlyLineData(this.loadedStats()?.byMonth ?? []));
  readonly departmentsChart = computed(() =>
    toNamedBarData(this.loadedStats()?.byDepartment ?? []),
  );
  readonly projectsChart = computed(() => toNamedBarData(this.loadedStats()?.byProject ?? []));
  readonly subProjectsChart = computed(() =>
    toNamedBarData(this.loadedStats()?.bySubProject ?? []),
  );

  readonly lineOptions = monthlyLineChartOptions(LIGHT_CHART_THEME);
  readonly horizontalBarOptions = horizontalBarChartOptions(LIGHT_CHART_THEME);
  readonly departmentBarOptions = withBarClick(barChartOptions(LIGHT_CHART_THEME), (index) =>
    this.openDepartment(index),
  );

  exportCsv() {
    const stats = this.loadedStats();
    if (!stats) {
      return;
    }
    const range = this.rangeState.range();
    const fileName = ['analytics-overview', range.from ?? 'start', range.to ?? 'today'].join('_');
    downloadTextFile(buildOverviewCsv(stats, range), `${fileName}.csv`, CSV_MIME_TYPE);
  }

  private openDepartment(index: number) {
    const department = this.loadedStats()?.byDepartment[index];
    if (department) {
      this.router.navigate(projectStatsLink(department.code), {
        queryParams: this.rangeState.linkParams(),
      });
    }
  }
}
