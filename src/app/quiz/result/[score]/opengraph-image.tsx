import { QUIZ_OG_SIZE, quizResultImage } from "@/components/quiz/quiz-og";

export const dynamic = "force-static";
export const size = QUIZ_OG_SIZE;
export const contentType = "image/png";
export const alt = "平均年収当てクイズの結果";

export default async function Image({ params }: { params: Promise<{ score: string }> }) {
  const { score } = await params;
  return quizResultImage("salary", score);
}

export { generateStaticParams } from "./page";
