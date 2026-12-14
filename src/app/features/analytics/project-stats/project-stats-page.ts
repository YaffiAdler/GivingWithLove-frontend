import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { map } from 'rxjs';
import { StatsApiService } from '../../../core/api/stats-api.service';
import { DepartmentNode } from '../../../models/project-tree.model';
import { ProjectStats } from '../../../models/stats.model';
import {
  horizontalBarChartOptions,
  LIGHT_CHART_THEME,
  monthlyLineChartOptions,
  provideAppCharts,
  withBarClick,
} from '../../../shared/charts/chart-theme';
import { toMonthlyLineData, toNamedBarData } from '../../../shared/charts/stats-chart-data';
import { DecimalNumberPipe } from '../../../shared/pipes/decimal-number.pipe';
import { PersonNamePipe } from '../../../shared/pipes/person-name.pipe';
import { DateRangeFilter } from '../../../shared/ui/date-range-filter/date-range-filter';
import { EmptyState } from '../../../shared/ui/empty-state';
import { ErrorState } from '../../../shared/ui/error-state';
import { KpiCard } from '../../../shared/ui/kpi-card';
import { Loading } from '../../../shared/ui/loading';
import { openVolunteerDetails } from '../../volunteers/volunteer-details/open-volunteer-details';
import { ANALYTICS_OVERVIEW_LINK, projectStatsLink } from '../analytics-links';
import { createProjectTreeResource, findDepartmentOf } from '../project-tree';
import { createRangeQueryState } from '../range-query-state';
import { DEPARTMENT_OWN_ROW_LABEL, labelDepartmentOwnRow } from './project-children';

/**
 * The stats of one department (its projects as children) or one project (its sub-projects).
 * Served by `analytics/projects/:code` and by the old `midData/:code` and `deepDataDisplay/:code`.
 */
@Component({
  selector: 'app-project-stats-page',
  imports: [
    DatePipe,
    RouterLink,
    BaseChartDirective,
    Loading,
    ErrorState,
    EmptyState,
    KpiCard,
    DateRangeFilter,
    PersonNamePipe,
    DecimalNumberPipe,
  ],
  providers: [provideAppCharts(LIGHT_CHART_THEME)],
  templateUrl: './project-stats-page.html',
  styleUrls: ['../analytics-page.scss', './project-stats-page.scss'],
})
export class ProjectStatsPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly statsApi = inject(StatsApiService);

  readonly rangeState = createRangeQueryState();
  readonly overviewLink = ANALYTICS_OVERVIEW_LINK;
  readonly projectLink = projectStatsLink;
  readonly departmentOwnRowLabel = DEPARTMENT_OWN_ROW_LABEL;

  /** Read from the route, so moving from a department to one of its projects reloads the page. */
  readonly projectCode = toSignal(
    this.route.paramMap.pipe(map((params) => toProjectCode(params.get('code')))),
    { requireSync: true },
  );

  /**
   * One request per code and range; a new one cancels the request still in flight.
   * An unknown code (404) gives `null`. A code that is not a number is never sent.
   */
  readonly stats = rxResource({
    params: () => {
      const code = this.projectCode();
      return code === null ? undefined : { code, range: this.rangeState.range() };
    },
    stream: ({ params }) => this.statsApi.findProject(params.code, params.range),
  });

  readonly loadedStats = computed<ProjectStats | null>(() =>
    this.stats.hasValue() ? this.stats.value() : null,
  );

  /** Only for the breadcrumb of a project: the stats do not name the project's department. */
  readonly tree = createProjectTreeResource();

  readonly notFound = computed(
    () => this.projectCode() === null || (this.stats.hasValue() && this.stats.value() === null),
  );

  /** Null hides the department level of the breadcrumb (a department, or a code not in the tree). */
  readonly department = computed<DepartmentNode | null>(() => {
    const stats = this.loadedStats();
    if (!stats || stats.isDepartment || !this.tree.hasValue()) {
      return null;
    }
    return findDepartmentOf(this.tree.value(), stats.projectCode);
  });

  readonly childrenTitle = computed(() =>
    this.loadedStats()?.isDepartment ? 'פרויקטים באגף' : 'תתי פרויקטים',
  );

  readonly monthsChart = computed(() => toMonthlyLineData(this.loadedStats()?.byMonth ?? []));
  readonly childrenChart = computed(() => {
    const stats = this.loadedStats();
    if (!stats) {
      return toNamedBarData([]);
    }
    return toNamedBarData(
      stats.isDepartment ? labelDepartmentOwnRow(stats.byChild, stats.projectCode) : stats.byChild,
    );
  });

  readonly lineOptions = monthlyLineChartOptions(LIGHT_CHART_THEME);
  readonly childrenBarOptions = horizontalBarChartOptions(LIGHT_CHART_THEME);
  /** A department's children are projects with a page of their own, so their bars are links. */
  readonly departmentChildrenBarOptions = withBarClick(this.childrenBarOptions, (index) =>
    this.openChild(index),
  );

  openVolunteer(volunteerCode: number) {
    openVolunteerDetails(this.dialog, volunteerCode);
  }

  private openChild(index: number) {
    const stats = this.loadedStats();
    const child = stats?.byChild[index];
    // A department's own volunteerings are listed among its children; that row is this page.
    if (stats && child && child.code !== stats.projectCode) {
      this.router.navigate(projectStatsLink(child.code), {
        queryParams: this.rangeState.linkParams(),
      });
    }
  }
}

/** Project codes are whole numbers; anything else in the URL cannot be a project. */
function toProjectCode(value: string | null): number | null {
  return value !== null && /^\d{1,9}$/.test(value) ? Number(value) : null;
}
