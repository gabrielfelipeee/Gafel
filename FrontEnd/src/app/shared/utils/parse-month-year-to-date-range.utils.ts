const MONTH_YEAR_PATTERN = /^(0[1-9]|1[0-2])-(\d{4})$/;

interface DateRange {
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

export function parseMonthYearToDateRange(monthYear: string): DateRange | null {
  const match = MONTH_YEAR_PATTERN.exec(monthYear.trim());
  if (!match) return null;

  const [, monthPart, yearPart] = match;
  const year = Number(yearPart);
  const month = Number(monthPart);

  // Dia 0 do mês seguinte = último dia do mês atual (já considera ano bissexto).
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();

  return {
    startDate: `${yearPart}-${monthPart}-01`,
    endDate: `${yearPart}-${monthPart}-${String(lastDay).padStart(2, '0')}`,
  };
}
