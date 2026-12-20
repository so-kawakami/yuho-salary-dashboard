import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { QUIZ_NAMES, QUIZ_QUESTIONS, quizTitle, type QuizKind } from "@/lib/quiz-titles";
import { SITE_URL } from "@/lib/site";

// Xでシェアされる結果ページ（0〜10問正解の11ページ）の共通部分

const QUIZ_PATH: Record<QuizKind, string> = { salary: "/quiz", company: "/quiz/company" };
const DESCRIPTION: Record<QuizKind, string> = {
  salary: "有名企業の平均年収を4択で当てる全10問・約40秒のクイズ。あなたは何問わかる？",
  company: "平均年収・平均年齢・勤続年数だけを見て会社を当てる全10問のクイズ。あなたは何問わかる？",
};

export function quizResultStaticParams() {
  return Array.from({ length: QUIZ_QUESTIONS + 1 }, (_, i) => ({ score: String(i) }));
}

export function parseQuizScore(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const score = parseInt(raw, 10);
  return score <= QUIZ_QUESTIONS ? score : null;
}

export function quizResultMetadata(kind: QuizKind, raw: string): Metadata {
  const score = parseQuizScore(raw);
  if (score === null) return { title: QUIZ_NAMES[kind] };
  const { title: badge } = quizTitle(score, kind);
  const title = `${QUIZ_NAMES[kind]} ${QUIZ_QUESTIONS}問中${score}問正解【${badge}】`;
  const url = `${SITE_URL}${QUIZ_PATH[kind]}/result/${score}`;
  return {
    title,
    description: DESCRIPTION[kind],
    alternates: { canonical: url },
    // 点数だけが違うシェア用ページなので検索には出さない
    robots: { index: false, follow: true },
    openGraph: { title, description: DESCRIPTION[kind], url },
    twitter: { title, description: DESCRIPTION[kind], card: "summary_large_image" },
  };
}

export function QuizResultView({ kind, score }: { kind: QuizKind; score: number }) {
  const { title, comment } = quizTitle(score, kind);
  const other: QuizKind = kind === "salary" ? "company" : "salary";
  return (
    <div className="flex flex-col min-h-full bg-mesh">
      <Header />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6 space-y-6">
        <nav className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
          <Link prefetch={false} href="/" className="hover:text-[var(--color-primary)] transition-colors">
            ホーム
          </Link>
          <span>/</span>
          <Link prefetch={false} href={QUIZ_PATH[kind]} className="hover:text-[var(--color-primary)] transition-colors">
            {QUIZ_NAMES[kind]}
          </Link>
          <span>/</span>
          <span className="text-[var(--color-text-primary)]">結果</span>
        </nav>

        <div className="bg-white border-[1.5px] border-[var(--color-border)] rounded-2xl px-6 py-10 sm:px-10 text-center">
          <p className="text-sm text-[var(--color-text-muted)]">{QUIZ_NAMES[kind]}の結果</p>
          <h1 className="mt-2 flex items-baseline justify-center gap-2">
            <span className="text-7xl font-black text-[var(--color-primary)] leading-none">{score}</span>
            <span className="text-xl font-bold text-[var(--color-text-body)]">/ {QUIZ_QUESTIONS}問正解</span>
          </h1>
          <p className="text-2xl font-black text-[var(--color-text)] mt-4">{title}</p>
          <p className="text-[14.5px] text-[var(--color-text-muted)] mt-1">{comment}</p>
          <Link
            prefetch={false}
            href={QUIZ_PATH[kind]}
            className="mt-8 inline-flex items-center justify-center px-10 py-4 rounded-xl bg-[var(--color-primary)] text-white text-lg font-black hover:bg-[var(--color-primary-dark)] transition-colors"
          >
            自分も挑戦する
          </Link>
        </div>

        <p className="text-[13.5px] text-[var(--color-text-muted)] leading-relaxed">
          {DESCRIPTION[kind]}数字は有価証券報告書のものです。
          <Link prefetch={false} href={QUIZ_PATH[other]} className="text-[var(--color-primary)] font-bold hover:underline mx-1">
            {QUIZ_NAMES[other]}
          </Link>
          もあります。気になる会社は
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
