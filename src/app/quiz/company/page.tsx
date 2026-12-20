import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CompanyGuessQuiz } from "@/components/CompanyGuessQuiz";
import { getQuizPool } from "@/lib/quiz-pool";
import { SITE_URL } from "@/lib/site";

// 出題候補はビルド時に埋め込む静的ページ（毎回のサーバー処理なし）
export const dynamic = "force-static";

const title = "この会社、どこでしょう？｜平均年収と年齢から会社を当てるクイズ";
const description =
  "平均年収・平均年齢・平均勤続年数だけを見て、どの会社かを4択で当てる全10問のクイズ。数字は有価証券報告書の値です。";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/quiz/company` },
  openGraph: { title, description, url: `${SITE_URL}/quiz/company` },
  twitter: { title, description, card: "summary_large_image" },
};

export default function CompanyQuizPage() {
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
          <span className="text-[var(--color-text-primary)]">この会社、どこでしょう？</span>
        </nav>
        <h1 className="sr-only">この会社、どこでしょう？クイズ</h1>

        <CompanyGuessQuiz pool={pool} />

        <section className="text-[13.5px] text-[var(--color-text-muted)] leading-relaxed space-y-2">
          <p>
            出題は{pool.length}社からランダムに10社です。数字は各社の最新の有価証券報告書（金融庁EDINET）に載っている、提出会社単体の平均年間給与・平均年齢・平均勤続年数です。持株会社は本社の社員だけの数字なので、グループ全体の印象と違うことがあります。
          </p>
          <p>
            年収を当てる
            <Link prefetch={false} href="/quiz" className="text-[var(--color-primary)] font-bold hover:underline mx-1">
              平均年収当てクイズ
            </Link>
            もあります。
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
