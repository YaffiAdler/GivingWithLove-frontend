/** Whole numbers (counts), with Hebrew digit grouping. */
export const INTEGER_FORMAT = new Intl.NumberFormat('he-IL', { maximumFractionDigits: 0 });

/** Hours and money: the server rounds them to 2 places, so up to 2 decimals are shown. */
export const DECIMAL_FORMAT = new Intl.NumberFormat('he-IL', { maximumFractionDigits: 2 });
