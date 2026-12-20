// クイズの共通定数（クライアントからも読むので、データは import しない）

export const QUIZ_QUESTIONS = 10;
export const QUIZ_SECONDS_PER_QUESTION = 6;
export const COMPANY_QUIZ_SECONDS_PER_QUESTION = 8;

/** salary: 平均年収当てクイズ / company: この会社、どこでしょう */
export type QuizKind = "salary" | "company";

export const QUIZ_NAMES: Record<QuizKind, string> = {
  salary: "平均年収当てクイズ",
  company: "この会社どこでしょうクイズ",
};

/** 正解数に応じた称号 */
export function quizTitle(score: number, kind: QuizKind = "salary"): { title: string; comment: string } {
  if (kind === "company") {
    if (score >= 10) return { title: "企業データの達人", comment: "数字を見ただけで会社がわかる域です" };
    if (score >= 8) return { title: "敏腕アナリスト", comment: "年収と年齢から会社の姿が見えています" };
    if (score >= 6) return { title: "業界研究マニア", comment: "業界ごとの相場がしっかり頭に入っています" };
    if (score >= 4) return { title: "企業研究の入門者", comment: "意外な数字の会社がいくつかあったはず" };
    return { title: "のびしろの塊", comment: "知らない数字が多いほど、調べがいがあります" };
  }
  if (score >= 10) return { title: "年収マスター", comment: "全問正解。各社の年収が頭に入っています" };
  if (score >= 8) return { title: "人事部長クラス", comment: "ほとんどの会社の相場を見抜きました" };
  if (score >= 6) return { title: "業界通", comment: "世の中の年収感覚はかなり正確です" };
  if (score >= 4) return { title: "年収ウォッチャー見習い", comment: "意外な会社がいくつかあったはず" };
  return { title: "のびしろの塊", comment: "知らない数字が多いほど、調べがいがあります" };
}
