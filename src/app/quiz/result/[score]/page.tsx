import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  QuizResultView,
  parseQuizScore,
  quizResultMetadata,
  quizResultStaticParams,
} from "@/components/quiz/QuizResultView";

// Xでシェアされる結果ページ。0〜10問正解の11ページだけを事前生成する。
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return quizResultStaticParams();
}

export async function generateMetadata({ params }: { params: Promise<{ score: string }> }): Promise<Metadata> {
  const { score } = await params;
  return quizResultMetadata("salary", score);
}

export default async function QuizResultPage({ params }: { params: Promise<{ score: string }> }) {
  const { score: raw } = await params;
  const score = parseQuizScore(raw);
  if (score === null) notFound();
  return <QuizResultView kind="salary" score={score} />;
}
