import { OverviewStats } from '../../../models/stats.model';
import { buildOverviewCsv, CSV_BOM, encodeCsv } from './overview-csv';

describe('overview CSV', () => {
  describe('encodeCsv', () => {
    it('starts with a UTF-8 BOM and ends every record with CRLF', () => {
      const csv = encodeCsv([['א', 1], ['ב', 2]]);
      expect(csv.charCodeAt(0)).toBe(0xfeff);
      expect(csv).toBe(`${CSV_BOM}א,1\r\nב,2\r\n`);
    });

    it('keeps Hebrew text as it is', () => {
      expect(encodeCsv([['שידוכים', 'נותנים כתף']])).toBe(`${CSV_BOM}שידוכים,נותנים כתף\r\n`);
    });

    it('quotes a value with a comma', () => {
      expect(encodeCsv([['בנים, בנות']])).toBe(`${CSV_BOM}"בנים, בנות"\r\n`);
    });

    it('doubles quotes inside a quoted value', () => {
      expect(encodeCsv([['הרה"ח כהן']])).toBe(`${CSV_BOM}"הרה""ח כהן"\r\n`);
    });

    it('quotes a value with a line break', () => {
      expect(encodeCsv([['שורה\nשנייה', 'א\r\nב']])).toBe(`${CSV_BOM}"שורה\nשנייה","א\r\nב"\r\n`);
    });

    it('writes numbers as they are, decimals with a dot', () => {
      expect(encodeCsv([[0, 0.03, 1234.5]])).toBe(`${CSV_BOM}0,0.03,1234.5\r\n`);
    });

    it('writes an empty row as an empty line', () => {
      expect(encodeCsv([['א'], [], ['ב']])).toBe(`${CSV_BOM}א\r\n\r\nב\r\n`);
    });

    it('turns a text that looks like a formula into plain text', () => {
      expect(encodeCsv([['=1+1', '+972', '-', '@x']])).toBe(`${CSV_BOM}'=1+1,'+972,'-,'@x\r\n`);
    });
  });

  describe('buildOverviewCsv', () => {
    const stats: OverviewStats = {
      totalVolunteerings: 18,
      activeVolunteers: 4,
      totalHours: 0.15,
      totalValue: 0,
      byMonth: [
        { year: 2026, month: 2, count: 1, hours: 0.02 },
        { year: 2026, month: 3, count: 3, hours: 0 },
      ],
      byDepartment: [{ code: 29, name: 'חסד', count: 4, hours: 0.05, value: 0 }],
      byProject: [{ code: 11, name: 'שידוכים, כללי', count: 3, hours: 0.05, value: 0 }],
      bySubProject: [{ code: 2, name: 'בנים "א"', count: 2, hours: 0.03, value: 0 }],
    };

    function lines(csv: string): string[] {
      return csv.slice(CSV_BOM.length).split('\r\n');
    }

    it('starts with the BOM', () => {
      expect(buildOverviewCsv(stats, {}).startsWith(CSV_BOM)).toBeTrue();
    });

    it('writes the range, with "הכל" for an open side', () => {
      expect(lines(buildOverviewCsv(stats, {})).slice(0, 3)).toEqual([
        'פעילות הארגון',
        'מתאריך,הכל',
        'עד תאריך,הכל',
      ]);
      expect(lines(buildOverviewCsv(stats, { from: '2026-01-01' })).slice(1, 3)).toEqual([
        'מתאריך,2026-01-01',
        'עד תאריך,הכל',
      ]);
    });

    it('writes the totals', () => {
      const result = lines(buildOverviewCsv(stats, {}));
      expect(result).toContain('התנדבויות,18');
      expect(result).toContain('מתנדבים פעילים,4');
      expect(result).toContain('שעות,0.15');
      expect(result).toContain('שווי (₪),0');
    });

    it('writes one row per month as yyyy-MM', () => {
      const result = lines(buildOverviewCsv(stats, {}));
      const header = result.indexOf('חודש,התנדבויות,שעות');
      expect(result.slice(header + 1, header + 3)).toEqual(['2026-02,1,0.02', '2026-03,3,0']);
    });

    it('writes every breakdown with escaped names', () => {
      const result = lines(buildOverviewCsv(stats, {}));
      expect(result).toContain('לפי אגף');
      expect(result).toContain('29,חסד,4,0.05,0');
      expect(result).toContain('לפי פרויקט');
      expect(result).toContain('11,"שידוכים, כללי",3,0.05,0');
      expect(result).toContain('לפי תת-פרויקט');
      expect(result).toContain('2,"בנים ""א""",2,0.03,0');
    });

    it('writes only the headers of an empty breakdown', () => {
      const empty: OverviewStats = { ...stats, bySubProject: [] };
      const result = lines(buildOverviewCsv(empty, {}));
      const title = result.indexOf('לפי תת-פרויקט');
      expect(result.slice(title + 1)).toEqual(['קוד,שם,התנדבויות,שעות,שווי (₪)', '']);
    });
  });
});
