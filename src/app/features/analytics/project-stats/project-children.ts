import { NamedCount } from '../../../models/stats.model';

/** Label of the volunteerings booked on the department itself, not on one of its projects. */
export const DEPARTMENT_OWN_ROW_LABEL = 'ישירות על האגף';

/**
 * The children of a department as the chart shows them. The server lists the department's own
 * volunteerings as a child row with the department's code and name; it gets its own label so it
 * is not read as a project of the same name. Other rows are returned as they are.
 */
export function labelDepartmentOwnRow(
  children: readonly NamedCount[],
  departmentCode: number,
): NamedCount[] {
  return children.map((child) =>
    child.code === departmentCode ? { ...child, name: DEPARTMENT_OWN_ROW_LABEL } : child,
  );
}
