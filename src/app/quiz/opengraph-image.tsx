import { QUIZ_OG_SIZE, quizCoverImage } from "@/components/quiz/quiz-og";

export const dynamic = "force-static";
export const size = QUIZ_OG_SIZE;
export const contentType = "image/png";
export const alt = "平均年収当てクイズ";

export default async function Image() {
  return quizCoverImage("salary");
}
