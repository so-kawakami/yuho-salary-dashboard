import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { QUIZ_QUESTIONS, quizTitle } from "@/lib/quiz-titles";
import { SITE_URL } from "@/lib/site";

// Xでシェアされる結果ページ。0〜10問正解の11ページだけを事前生成する。
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from({ length: QUIZ_QUESTIONS + 1 }, (_, i) => ({ score: String(i) }));
}

function parseScore(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const score = parseInt(raw, 10);
  return score <= QUIZ_QUESTIONS ? score : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ score: string }>;
}): Promise<Metadata> {
  const { score: raw } = await params;
  const score = parseScore(raw);
  if (score === null) return { title: "平均年収当てクイズ" };
  const { title: badge } = quizTitle(score);
  const title = `平均年収当てクイズ ${QUIZ_QUESTIONS}問中${score}問正解【${badge}】`;
  const description = "有名企業の平均年収を4択で当てる全10問・約40秒のクイズ。あなたは何問わかる？";
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/quiz/result/${score}` },
    // 点数だけが違うシェア用ページなので検索には出さない
    robots: { index: false, follow: true },
    openGraph: { title, description, url: `${SITE_URL}/quiz/result/${score}` },
    twitter: { title, description, card: "summary_large_image" },
  };
}

export default async function QuizResultPage({
  params,
}: {
  params: Promise<{ score: string }>;
}) {
  const { score: raw } = await params;
  const score = parseScore(raw);
  if (score === null) notFound();
  const { title, comment } = quizTitle(score);

  return (
    <div className="flex flex-col min-h-full bg-mesh">
      <Header />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6 space-y-6">
        <nav className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
          <Link prefetch={false} href="/" className="hover:text-[var(--color-primary)] transition-colors">
            ホーム
          </Link>
          <span>/</span>
          <Link prefetch={false} href="/quiz" className="hover:text-[var(--color-primary)] transition-colors">
            平均年収当てクイズ
          </Link>
          <span>/</span>
          <span className="text-[var(--color-text-primary)]">結果</span>
        </nav>

        <div className="bg-white border-[1.5px] border-[var(--color-border)] rounded-2xl px-6 py-10 sm:px-10 text-center">
          <p className="text-sm text-[var(--color-text-muted)]">平均年収当てクイズの結果</p>
          <h1 className="mt-2 flex items-baseline justify-center gap-2">
            <span className="text-7xl font-black text-[var(--color-primary)] leading-none">{score}</span>
            <span className="text-xl font-bold text-[var(--color-text-body)]">/ {QUIZ_QUESTIONS}問正解</span>
          </h1>
          <p className="text-2xl font-black text-[var(--color-text)] mt-4">{title}</p>
          <p className="text-[14.5px] text-[var(--color-text-muted)] mt-1">{comment}</p>
          <Link
            prefetch={false}
            href="/quiz"
            className="mt-8 inline-flex items-center justify-center px-10 py-4 rounded-xl bg-[var(--color-primary)] text-white text-lg font-black hover:bg-[var(--color-primary-dark)] transition-colors"
          >
            自分も挑戦する（約40秒）
          </Link>
        </div>

        <p className="text-[13.5px] text-[var(--color-text-muted)] leading-relaxed">
          トヨタ、任天堂、キーエンス、三菱商事など有名企業の平均年収を4択で当てるクイズです。数字は有価証券報告書の平均年間給与。気になる会社は
          <Link prefetch={false} href="/ranking" className="text-[var(--color-primary)] font-bold hover:underline mx-1">
            年収ランキング
          </Link>
          で確かめられます。
        </p>
      </main>
      <Footer />
    </div>
  );
}
