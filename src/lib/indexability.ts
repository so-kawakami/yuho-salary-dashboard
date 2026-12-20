// 検索エンジンにインデックスさせる企業ページの判定。
// Search Console で「クロール済み - インデックス未登録」が多く、
// サイト全体の評価を下げている可能性があるため、中身の薄いページは
// noindex にしてサイトマップからも外す（ページ自体は人が見られるまま残す）。

import companiesJson from "@/data/generated/companies.json";

type SalaryRow = { fiscalYear?: string | null; avgSalary?: number | null };
type CompanyEntry = { salaryHistory?: SalaryRow[] };

const companies = companiesJson as unknown as Record<string, CompanyEntry>;

// 決算期 "YYYY-MM" を月数に変換（比較用）
function toMonths(fiscalYear: string | null | undefined): number | undefined {
  if (!fiscalYear) return undefined;
  const m = /^(\d{4})-(\d{2})$/.exec(fiscalYear);
  if (!m) return undefined;
  return Number(m[1]) * 12 + Number(m[2]) - 1;
}

// データ全体で最も新しい決算期
let newestMonths = 0;
for (const entry of Object.values(companies)) {
  const history = entry.salaryHistory ?? [];
  const months = toMonths(history[history.length - 1]?.fiscalYear);
  if (months !== undefined && months > newestMonths) newestMonths = months;
}

// 最新決算期がデータ全体の最新から18か月以上古い企業は、
// 上場廃止などで更新が止まっているとみなす
const STALE_MONTHS = 18;

export function isIndexableCompany(code: string): boolean {
  const entry = companies[code];
  if (!entry) return false;
  const history = entry.salaryHistory ?? [];
  const latest = history[history.length - 1];
  if (!latest?.avgSalary) return false;
  const months = toMonths(latest.fiscalYear);
  if (months === undefined) return false;
  return newestMonths - months < STALE_MONTHS;
}
