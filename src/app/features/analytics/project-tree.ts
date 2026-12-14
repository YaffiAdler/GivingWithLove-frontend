import { inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ProjectApiService } from '../../core/api/project-api.service';
import { DepartmentNode } from '../../models/project-tree.model';

/**
 * The department → project tree of an analytics page. It is a small lookup table that does not
 * depend on the date range, so each page loads it once. Must be created in an injection context.
 */
export function createProjectTreeResource() {
  const projectApi = inject(ProjectApiService);
  return rxResource({ stream: () => projectApi.getTree() });
}

/**
 * The department a project belongs to, or null when the code is not a project in the tree
 * (a department itself, or a project whose parent is not a department).
 */
export function findDepartmentOf(
  departments: readonly DepartmentNode[],
  projectCode: number,
): DepartmentNode | null {
  return (
    departments.find((department) =>
      department.projects.some((project) => project.projectCode === projectCode),
    ) ?? null
  );
}
