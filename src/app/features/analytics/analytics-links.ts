/** Router commands of the analytics pages, so every link uses the same clean routes. */
export const ANALYTICS_OVERVIEW_LINK = ['/data'];
export const VOLUNTEER_RANKING_LINK = ['/analytics/volunteers'];

/** The stats page of a department or a project. */
export function projectStatsLink(projectCode: number): (string | number)[] {
  return ['/analytics/projects', projectCode];
}
