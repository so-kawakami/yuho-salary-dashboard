/** "2026-03" → "2026年3月期" */
export function formatFiscalYear(fy: string): string {
  const [y, m] = fy.split("-");
  return y && m ? `${y}年${parseInt(m, 10)}月期` : "";
}
