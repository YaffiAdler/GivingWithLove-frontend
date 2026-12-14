import { NamedCount } from '../../../models/stats.model';
import { DEPARTMENT_OWN_ROW_LABEL, labelDepartmentOwnRow } from './project-children';

describe('labelDepartmentOwnRow', () => {
  const children: NamedCount[] = [
    { code: 11, name: 'שידוכים', count: 3, hours: 0.05, value: 0 },
    { code: 29, name: 'חסד', count: 1, hours: 0, value: 0 },
  ];

  it('relabels only the row of the department itself', () => {
    const result = labelDepartmentOwnRow(children, 29);
    expect(result.map((child) => child.name)).toEqual(['שידוכים', DEPARTMENT_OWN_ROW_LABEL]);
    expect(result[1].count).toBe(1);
  });

  it('keeps the order and does not change the input', () => {
    labelDepartmentOwnRow(children, 29);
    expect(children[1].name).toBe('חסד');
  });

  it('returns the rows as they are when the department has no own row', () => {
    expect(labelDepartmentOwnRow(children, 30)).toEqual(children);
  });
});
