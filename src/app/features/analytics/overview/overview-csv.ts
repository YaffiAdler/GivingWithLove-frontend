import { MonthlyCount, NamedCount, OverviewStats } from '../../../models/stats.model';
import { DateRange } from '../../../shared/ui/date-range-filter/date-range';

/** Excel opens a UTF-8 CSV as UTF-8 (and shows Hebrew correctly) only when it starts with a BOM. */
export const CSV_BOM = '\uFEFF';
/** CSV records end with CRLF (RFC 4180), which Excel expects too. */
const CSV_LINE_END = '\r\n';

type CsvCell = string | number;

const NAMED_COLUMNS = ['קוד', 'שם', 'התנדבויות', 'שעות', 'שווי (₪)'];

/**
 * The overview as a CSV file: the range, the totals and every breakdown shown on the page,
 * one block per breakdown with a blank line between blocks. Numbers are written as the server
 * sent them; only the encoding happens here.
 */
export function buildOverviewCsv(stats: OverviewStats, range: DateRange): string {
  const rows: CsvCell[][] = [
    ['פעילות הארגון'],
    ['מתאריך', range.from ?? 'הכל'],
    ['עד תאריך', range.to ?? 'הכל'],
    [],
    ['מדד', 'ערך'],
    ['התנדבויות', stats.totalVolunteerings],
    ['מתנדבים פעילים', stats.activeVolunteers],
    ['שעות', stats.totalHours],
    ['שווי (₪)', stats.totalValue],
    [],
    ['לפי חודש'],
    ['חודש', 'התנדבויות', 'שעות'],
    ...stats.byMonth.map(monthRow),
    [],
    ['לפי אגף'],
    NAMED_COLUMNS,
    ...stats.byDepartment.map(namedRow),
    [],
    ['לפי פרויקט'],
    NAMED_COLUMNS,
    ...stats.byProject.map(namedRow),
    [],
    ['לפי תת-פרויקט'],
    NAMED_COLUMNS,
    ...stats.bySubProject.map(namedRow),
  ];
  return encodeCsv(rows);
}

/** Encodes rows as CSV text with a BOM; each value is quoted only when it needs it. */
export function encodeCsv(rows: readonly (readonly CsvCell[])[]): string {
  return CSV_BOM + rows.map((row) => row.map(encodeCell).join(',')).join(CSV_LINE_END) + CSV_LINE_END;
}

function encodeCell(cell: CsvCell): string {
  if (typeof cell === 'number') {
    return String(cell);
  }
  const text = neutralizeFormula(cell);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * A text cell that starts like a formula would be run by Excel (CSV injection), so it gets a
 * leading apostrophe and is shown as text. Names come from user input, so this can happen.
 */
function neutralizeFormula(text: string): string {
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

function monthRow(row: MonthlyCount): CsvCell[] {
  return [`${row.year}-${String(row.month).padStart(2, '0')}`, row.count, row.hours];
}

function namedRow(item: NamedCount): CsvCell[] {
  return [item.code, item.name, item.count, item.hours, item.value];
}
