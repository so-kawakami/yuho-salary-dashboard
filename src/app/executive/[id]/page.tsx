import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { RankingNav } from "@/components/RankingNav";
import { formatManYen } from "@/lib/format";
import { fyLabel, getAllOfficers, getOfficer, getOfficersByCompany, latestOf } from "@/lib/officers";

const SITE_URL = "https://yuho-nenshu.com";

export const dynamic = "force-static";
export const dynamicParams = false;

// データを取り込むまでは0件。空配列だとビルドで弾かれる構成があるので、
// そのときは仮の1件を返して notFound にする。
const PLACEHOLDER_ID = "__placeholder__";

export function generateStaticParams() {
  const all = getAllOfficers();
  if (all.length === 0) return [{ id: PLACEHOLDER_ID }];
  return all.map((o) => ({ id: o.id }));
}

const man = (yen: number) => formatManYen(Math.round(yen / 10000));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const o = getOfficer(id);
  if (!o) return {};
  const l = latestOf(o);
  const role = l.title ? `${o.companyName} ${l.title}` : o.companyName;
  return {
    title: `${o.name}（${role}）の役員報酬は${man(l.totalYen)}【${fyLabel(l.fiscalYear)}】`,
    description:
      `${o.companyName}の${o.name}氏の役員報酬（連結報酬等の総額）は${fyLabel(l.fiscalYear)}で${man(l.totalYen)}。` +
      `有価証券報告書の個別開示（報酬1億円以上）から、推移と従業員平均年収との倍率を掲載。`,
    alternates: { canonical: `${SITE_URL}/executive/${o.id}` },
  };
}

export default async function ExecutivePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = getOfficer(id);
  if (!o) notFound();

  const l = latestOf(o);
  const all = getAllOfficers();
  const rank = all.findIndex((x) => x.id === o.id) + 1;
  const ratio = l.employeeAvgSalary ? l.totalYen / l.employeeAvgSalary : null;
  const prev = o.history.length >= 2 ? o.history[o.history.length - 2] : null;
  const colleagues = getOfficersByCompany(o.companyCode).filter((x) => x.id !== o.id);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "ホーム", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "役員報酬ランキング", item: `${SITE_URL}/ranking/executive-pay` },
      { "@type": "ListItem", position: 3, name: "報酬1億円以上の役員", item: `${SITE_URL}/ranking/executive-pay/individual` },
      { "@type": "ListItem", position: 4, name: o.name, item: `${SITE_URL}/executive/${o.id}` },
    ],
  };

  return (
    <div className="flex flex-col min-h-full bg-mesh">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <nav className="flex flex-wrap items-center gap-2 text-sm text-[var(--color-text-muted)]">
          <Link prefetch={false} href="/" className="hover:text-[var(--color-primary)] transition-colors">ホーム</Link>
          <span>/</span>
          <Link prefetch={false} href="/ranking/executive-pay/individual" className="hover:text-[var(--color-primary)] transition-colors">報酬1億円以上の役員</Link>
          <span>/</span>
          <span className="text-[var(--color-text-primary)]">{o.name}</span>
        </nav>

        <div>
          <h1 className="text-2xl font-extrabold text-[var(--color-text-primary)] mb-1">
            {o.name}の役員報酬
          </h1>
          <p className="text-sm text-[var(--color-text-muted)]">
            <Link prefetch={false} href={`/company/${o.companyCode}`} className="hover:text-[var(--color-primary)]">
              {o.companyName}
            </Link>
            {l.title ? `・${l.title}` : ""}（{fyLabel(l.fiscalYear)}の有価証券報告書）
          </p>
        </div>

        <div className="glass rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-[var(--color-text-muted)]">連結報酬等の総額</p>
            <p className="text-2xl font-extrabold text-gradient">{man(l.totalYen)}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-text-muted)]">従業員平均年収との倍率</p>
            <p className="text-2xl font-extrabold text-[var(--color-text-primary)]">
              {ratio ? `${ratio.toFixed(1)}倍` : "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-text-muted)]">掲載{all.length.toLocaleString()}名中の順位</p>
            <p className="text-2xl font-extrabold text-[var(--color-text-primary)]">{rank.toLocaleString()}位</p>
          </div>
        </div>

        <div className="glass rounded-2xl p-5 text-sm text-[var(--color-text-secondary)] leading-relaxed space-y-2">
          <p>
            {o.companyName}の有価証券報告書（{fyLabel(l.fiscalYear)}）によると、{o.name}氏の連結報酬等の総額は{man(l.totalYen)}です。
            {l.employeeAvgSalary
              ? `同じ期の従業員の平均年間給与は${man(l.employeeAvgSalary)}で、その${ratio!.toFixed(1)}倍にあたります。`
              : ""}
          </p>
          {prev && (
            <p>
              前の期（{fyLabel(prev.fiscalYear)}）は{man(prev.totalYen)}で、
              {l.totalYen === prev.totalYen
                ? "変わっていません。"
                : `${man(Math.abs(l.totalYen - prev.totalYen))}${l.totalYen > prev.totalYen ? "増えて" : "減って"}います。`}
            </p>
          )}
          <p className="text-xs text-[var(--color-text-muted)]">
            連結報酬等の総額は、提出会社と主要な連結子会社から受け取った報酬（基本報酬・賞与・株式報酬など）の合計です。
            報酬が1億円以上の役員は、有価証券報告書で氏名と金額の開示が義務付けられています。
          </p>
        </div>

        {o.history.length >= 2 && (
          <div className="glass rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)]">決算期</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)]">役職</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)]">連結報酬等の総額</th>
                </tr>
              </thead>
              <tbody>
                {[...o.history].reverse().map((h) => (
                  <tr key={h.fiscalYear} className="border-b border-[var(--color-border)]">
                    <td className="px-4 py-3">{fyLabel(h.fiscalYear)}</td>
                    <td className="px-4 py-3 text-[var(--color-text-muted)]">{h.title ?? "—"}</td>
                    <td className="px-4 py-3 text-right font-semibold">{man(h.totalYen)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {colleagues.length > 0 && (
          <div className="glass rounded-2xl p-5">
            <h2 className="text-base font-bold text-[var(--color-text-primary)] mb-3">
              {o.companyName}のほかの報酬1億円以上の役員
            </h2>
            <ul className="space-y-1.5 text-sm">
              {colleagues.map((c) => (
                <li key={c.id} className="flex justify-between gap-4">
                  <Link prefetch={false} href={`/executive/${c.id}`} className="text-[var(--color-primary)] hover:underline">
                    {c.name}
                  </Link>
                  <span className="text-[var(--color-text-secondary)]">{man(latestOf(c).totalYen)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-3 text-sm">
          <Link prefetch={false} href={`/company/${o.companyCode}`} className="text-[var(--color-primary)] hover:underline">
            {o.companyName}の平均年収を見る
          </Link>
          <Link prefetch={false} href="/ranking/executive-pay/individual" className="text-[var(--color-primary)] hover:underline">
            報酬1億円以上の役員一覧
          </Link>
        </div>

        <RankingNav current="" />
      </main>
      <Footer />
    </div>
  );
}
