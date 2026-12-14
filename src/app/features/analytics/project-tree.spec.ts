import { DepartmentNode } from '../../models/project-tree.model';
import { findDepartmentOf } from './project-tree';

describe('findDepartmentOf', () => {
  const tree: DepartmentNode[] = [
    {
      projectCode: 29,
      projectName: 'חסד',
      projects: [
        { projectCode: 11, projectName: 'שידוכים', subProjects: [] },
        { projectCode: 12, projectName: 'נותנים כתף', subProjects: [] },
      ],
    },
    { projectCode: 30, projectName: 'תורה', projects: [] },
  ];

  it('finds the department of a project', () => {
    expect(findDepartmentOf(tree, 12)?.projectCode).toBe(29);
  });

  it('gives null for a department itself', () => {
    expect(findDepartmentOf(tree, 29)).toBeNull();
  });

  it('gives null for a code that is not in the tree', () => {
    expect(findDepartmentOf(tree, 574)).toBeNull();
    expect(findDepartmentOf([], 11)).toBeNull();
  });
});
