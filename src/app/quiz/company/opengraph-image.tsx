import { QUIZ_OG_SIZE, quizCoverImage } from "@/components/quiz/quiz-og";

export const dynamic = "force-static";
export const size = QUIZ_OG_SIZE;
export const contentType = "image/png";
export const alt = "この会社どこでしょうクイズ";

export default async function Image() {
  return quizCoverImage("company");
}
