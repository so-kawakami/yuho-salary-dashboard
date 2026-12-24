import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { RankingNav } from "@/components/RankingNav";
import { RankingJsonLd } from "@/components/RankingJsonLd";
import { getFemaleManagerRanking } from "@/db/safe-queries";

export const metadata: Metadata = {
  alternates: { canonical: "/ranking/female-managers" },
  title: "【2026年最新】女性管理職比率ランキング｜上場企業DEI指標",
  description:
    "有価証券報告書をもとにした上場企業の女性管理職比率ランキング。男女賃金格差・男性育休取得率も掲載。",
};

export const dynamic = "force-static";

export default function FemaleManagersPage() {
  const data = getFemaleManagerRanking(200);

  return (
    <div className="flex flex-col min-h-full bg-mesh">
      <RankingJsonLd
        listName="女性管理職比率ランキング（上場企業）"
        path="/ranking/female-managers"
        breadcrumbLabel="女性管理職比率"
        items={data}
      />
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <nav className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
          <Link prefetch={false} href="/" className="hover:text-[var(--color-primary)] transition-colors">ホーム</Link>
          <span>/</span>
          <Link prefetch={false} href="/ranking" className="hover:text-[var(--color-primary)] transition-colors">ランキング</Link>
          <span>/</span>
          <span className="text-[var(--color-text-primary)]">女性管理職比率</span>
        </nav>

        <div>
          <h1 className="text-2xl font-extrabold text-[var(--color-text-primary)] mb-1">
            女性管理職比率ランキング
          </h1>
          <p className="text-sm text-[var(--color-text-muted)]">
            有価証券報告書ベース・DEI指標トップ{data.length}社
          </p>
        </div>

        <div className="glass rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] w-10">順位</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)]">企業名</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] hidden sm:table-cell">業界</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)]">女性管理職比率</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)] hidden md:table-cell">男女賃金格差</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)] hidden lg:table-cell">平均年収</th>
                </tr>
              </thead>
              <tbody>
                {data.map((row: any, i: number) => (
                  <tr key={row.code} className="border-b border-[var(--color-border)] hover:bg-[var(--color-surface-secondary)] transition-colors">
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs font-bold ${i < 3 ? "text-[var(--color-primary)]" : "text-[var(--color-text-muted)]"}`}>
                        {i + 1}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link prefetch={false} href={`/company/${row.code}`} className="font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-primary)] transition-colors">
                        {row.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-[var(--color-text-muted)] hidden sm:table-cell text-xs">
                      {row.industry}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-gradient">
                      {row.femaleManagerRate}%
                    </td>
                    <td className="px-4 py-3 text-right hidden md:table-cell">
                      {row.genderWageGapAll != null ? (
                        <span className="text-[var(--color-text-secondary)]">{row.genderWageGapAll}%</span>
                      ) : "-"}
                    </td>
                    <td className="px-4 py-3 text-right text-[var(--color-text-secondary)] hidden lg:table-cell">
                      {row.avgSalary > 0 ? `${row.avgSalary.toLocaleString()}万円` : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass rounded-2xl p-4 text-xs text-[var(--color-text-muted)] leading-relaxed">
          <strong className="text-[var(--color-text-secondary)]">データについて：</strong>
          2023年3月期以降に開示義務化されたDEI指標（女性活躍推進法・改正労働施策総合推進法）に基づくデータです。
          男女賃金格差は女性賃金÷男性賃金で算出。100%が完全均等。
          <a href="https://disclosure.edinet-fsa.go.jp/" target="_blank" rel="noopener noreferrer"
            className="text-[var(--color-primary)] hover:underline ml-1">EDINETで原典を確認</a>
        </div>

        <RankingNav current="/ranking/female-managers" />
      </main>
      <Footer />
    </div>
  );
}
