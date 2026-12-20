import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { RankingNav } from "@/components/RankingNav";
import { formatManYen } from "@/lib/format";
import { fyLabel, getAllOfficers, getLatestFiscalYear, latestOf } from "@/lib/officers";

const SITE_URL = "https://yuho-nenshu.com";
const man = (yen: number) => formatManYen(Math.round(yen / 10000));

export function generateMetadata(): Metadata {
  const list = getAllOfficers();
  const fy = getLatestFiscalYear();
  if (list.length === 0) {
    // データを取り込むまでは中身がないので検索に出さない
    return {
      title: "報酬1億円以上の役員一覧",
      robots: { index: false, follow: true },
    };
  }
  const top = list[0];
  return {
    title: `報酬1億円以上の役員一覧・ランキング（${list.length.toLocaleString()}名）【${fy ? fyLabel(fy) : "最新"}】`,
    description:
      `有価証券報告書で個別開示された報酬1億円以上の役員${list.length.toLocaleString()}名を報酬額の順に掲載。` +
      `最高額は${top.companyName}の${top.name}氏で${man(latestOf(top).totalYen)}。従業員平均年収との倍率も確認できます。`,
    alternates: { canonical: `${SITE_URL}/ranking/executive-pay/individual` },
  };
}

export const dynamic = "force-static";

export default function IndividualExecPayPage() {
  const list = getAllOfficers();

  return (
    <div className="flex flex-col min-h-full bg-mesh">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <nav className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
          <Link prefetch={false} href="/" className="hover:text-[var(--color-primary)] transition-colors">ホーム</Link>
          <span>/</span>
          <Link prefetch={false} href="/ranking/executive-pay" className="hover:text-[var(--color-primary)] transition-colors">役員報酬</Link>
          <span>/</span>
          <span className="text-[var(--color-text-primary)]">報酬1億円以上の役員</span>
        </nav>

        <div>
          <h1 className="text-2xl font-extrabold text-[var(--color-text-primary)] mb-1">
            報酬1億円以上の役員一覧
          </h1>
          <p className="text-sm text-[var(--color-text-muted)]">
            有価証券報告書の「役員ごとの連結報酬等の総額」から{list.length.toLocaleString()}名を掲載
          </p>
        </div>

        {list.length === 0 ? (
          <div className="glass rounded-2xl p-5 text-sm text-[var(--color-text-secondary)]">
            データを準備中です。企業ごとの役員報酬は
            <Link prefetch={false} href="/ranking/executive-pay" className="text-[var(--color-primary)] hover:underline mx-1">
              役員報酬ランキング
            </Link>
            で確認できます。
          </div>
        ) : (
          <div className="glass rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] w-10">順位</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)]">氏名</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)]">企業</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)]">報酬総額</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)] hidden md:table-cell">従業員年収比</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((o, i) => {
                    const l = latestOf(o);
                    return (
                      <tr key={o.id} className="border-b border-[var(--color-border)] hover:bg-[var(--color-surface-secondary)] transition-colors">
                        <td className="px-4 py-3 text-center text-xs font-bold text-[var(--color-text-muted)]">{i + 1}</td>
                        <td className="px-4 py-3">
                          <Link prefetch={false} href={`/executive/${o.id}`} className="font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-primary)]">
                            {o.name}
                          </Link>
                          {l.title && <span className="block text-xs text-[var(--color-text-muted)]">{l.title}</span>}
                        </td>
                        <td className="px-4 py-3">
                          <Link prefetch={false} href={`/company/${o.companyCode}`} className="text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">
                            {o.companyName}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-right font-bold">{man(l.totalYen)}</td>
                        <td className="px-4 py-3 text-right text-[var(--color-text-secondary)] hidden md:table-cell">
                          {l.employeeAvgSalary ? `${(l.totalYen / l.employeeAvgSalary).toFixed(1)}倍` : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="glass rounded-2xl p-4 text-xs text-[var(--color-text-muted)] leading-relaxed">
          <strong className="text-[var(--color-text-secondary)]">データについて：</strong>
          連結報酬等の総額が1億円以上の役員は、有価証券報告書で氏名と金額の開示が義務付けられています。
          各社の直近の有価証券報告書（EDINET）に記載された金額で、決算期は会社ごとに異なります。
        </div>

        <RankingNav current="/ranking/executive-pay/individual" />
      </main>
      <Footer />
    </div>
  );
}
