import { Routes } from '@angular/router';

function loadProjectStatsPage() {
  return import('./features/analytics/project-stats/project-stats-page').then(
    (m) => m.ProjectStatsPage,
  );
}

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: 'home',
    loadComponent: () => import('./features/home/home-page').then((m) => m.HomePage),
  },
  {
    path: 'v',
    loadComponent: () => import('./features/volunteering/volunteering').then((m) => m.Volunteering),
  },
  {
    path: 'volunteer',
    loadComponent: () => import('./features/volunteers/volunteer').then((m) => m.Volunteer),
    children: [
      { path: '', redirectTo: 'allvolunteers', pathMatch: 'full' },
      {
        path: 'allvolunteers',
        loadComponent: () =>
          import('./features/volunteers/all-volunteers/all-volunteers').then((m) => m.AllVolunteers),
        children: [
          {
            path: 'volunteer-details',
            loadComponent: () =>
              import('./features/volunteers/volunteer-details/volunteer-details').then(
                (m) => m.VolunteerDetails,
              ),
          },
        ],
      },
      {
        path: 'addvolunteer/add',
        loadComponent: () =>
          import('./features/volunteers/add-volunteer/add-volunteer').then((m) => m.AddVolunteer),
      },
      {
        path: 'addvolunteer/edit/:id',
        loadComponent: () =>
          import('./features/volunteers/add-volunteer/add-volunteer').then((m) => m.AddVolunteer),
      },
    ],
  },
  {
    path: 'project',
    loadComponent: () => import('./features/projects/project/project').then((m) => m.Project),
  },
  {
    path: 'eichud',
    loadComponent: () => import('./features/eichud/eichud').then((m) => m.Eichud),
  },
  {
    path: 'position',
    loadComponent: () => import('./features/positions/position').then((m) => m.Position),
  },
  {
    path: 'data',
    loadComponent: () =>
      import('./features/analytics/overview/analytics-overview-page').then(
        (m) => m.AnalyticsOverviewPage,
      ),
  },
  {
    path: 'analytics/projects/:code',
    loadComponent: loadProjectStatsPage,
  },
  // Old addresses of the department and project pages, kept so saved links keep working.
  { path: 'midData/:code', loadComponent: loadProjectStatsPage },
  { path: 'deepDataDisplay/:code', loadComponent: loadProjectStatsPage },
  {
    path: 'analytics/volunteers',
    loadComponent: () =>
      import('./features/analytics/volunteer-ranking/volunteer-ranking-page').then(
        (m) => m.VolunteerRankingPage,
      ),
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/log-in').then((m) => m.LogIn),
  },
  {
    path: 'domain',
    loadComponent: () => import('./features/projects/domains/domains').then((m) => m.Domains),
    children: [
      {
        path: 'project',
        loadComponent: () => import('./features/projects/project/project').then((m) => m.Project),
      },
      {
        path: 'sub/:id/:name',
        loadComponent: () =>
          import('./features/projects/sub-project/sub-project').then((m) => m.SubProject),
      },
    ],
  },
  { path: '**', redirectTo: 'home' },
];
