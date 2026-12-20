// 有価証券報告書の提出日を、決算期（"YYYY-MM"）から推定する。
// 有報は決算期末から3か月以内に提出されるため、
// 「決算月の3か月後の月末」をページ内容が更新された日とみなす。
// sitemap の lastModified に使う（ビルド日時を入れると全ページが毎回
// 「更新された」ことになり、Google が lastmod を信用しなくなるため）。

export function estimateFilingDate(fiscalYear: string | undefined | null): Date | undefined {
  if (!fiscalYear) return undefined;
  const m = /^(\d{4})-(\d{2})$/.exec(fiscalYear);
  if (!m) return undefined;
  const year = Number(m[1]);
  const month = Number(m[2]); // 1-12
  // 決算月 + 3 か月の月末 = (決算月 + 4) か月目の 0 日
  return new Date(Date.UTC(year, month - 1 + 4, 0));
}

export function latestDate(dates: (Date | undefined)[]): Date | undefined {
  let latest: Date | undefined;
  for (const d of dates) {
    if (d && (!latest || d > latest)) latest = d;
  }
  return latest;
}
