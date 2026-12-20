import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SalaryQuiz } from "@/components/SalaryQuiz";
import { getQuizPool } from "@/lib/quiz-pool";
import { SITE_URL } from "@/lib/site";

// 出題候補はビルド時に埋め込む静的ページ（毎回のサーバー処理なし）
export const dynamic = "force-static";

const title = "平均年収当てクイズ｜この会社の平均年収、当てられる？";
const description =
  "トヨタ、任天堂、キーエンス、三菱商事…有名企業の平均年収を4択で当てる全10問・約40秒のクイズ。数字は有価証券報告書の平均年間給与です。";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/quiz` },
  openGraph: { title, description, url: `${SITE_URL}/quiz` },
  twitter: { title, description, card: "summary_large_image" },
};

export default function QuizPage() {
  const pool = getQuizPool();

  return (
    <div className="flex flex-col min-h-full bg-mesh">
      <Header />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6 space-y-6">
        <nav className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
          <Link prefetch={false} href="/" className="hover:text-[var(--color-primary)] transition-colors">
            ホーム
          </Link>
          <span>/</span>
          <span className="text-[var(--color-text-primary)]">平均年収当てクイズ</span>
        </nav>
        <h1 className="sr-only">平均年収当てクイズ</h1>

        <SalaryQuiz pool={pool} />

        <section className="text-[13.5px] text-[var(--color-text-muted)] leading-relaxed space-y-2">
          <p>
            出題は{pool.length}社からランダムに10社です。平均年収は各社の最新の有価証券報告書（金融庁EDINET）に載っている、提出会社単体の平均年間給与です。持株会社は本社の社員だけの平均なので、グループ全体の平均より高く出ることがあります。
          </p>
          <p>
            ほかの会社は
            <Link prefetch={false} href="/ranking" className="text-[var(--color-primary)] font-bold hover:underline mx-1">
              年収ランキング
            </Link>
            や
            <Link prefetch={false} href="/search" className="text-[var(--color-primary)] font-bold hover:underline mx-1">
              企業検索
            </Link>
            で調べられます。数字から会社を当てる
            <Link prefetch={false} href="/quiz/company" className="text-[var(--color-primary)] font-bold hover:underline mx-1">
              この会社、どこでしょう？
            </Link>
            もあります。
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
