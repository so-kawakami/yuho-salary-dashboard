// 平均年収当てクイズの共通定数（クライアントからも読むので、データは import しない）

export const QUIZ_QUESTIONS = 10;
export const QUIZ_SECONDS_PER_QUESTION = 6;

/** 正解数に応じた称号 */
export function quizTitle(score: number): { title: string; comment: string } {
  if (score >= 10) return { title: "年収マスター", comment: "全問正解。各社の年収が頭に入っています" };
  if (score >= 8) return { title: "人事部長クラス", comment: "ほとんどの会社の相場を見抜きました" };
  if (score >= 6) return { title: "業界通", comment: "世の中の年収感覚はかなり正確です" };
  if (score >= 4) return { title: "年収ウォッチャー見習い", comment: "意外な会社がいくつかあったはず" };
  return { title: "のびしろの塊", comment: "知らない数字が多いほど、調べがいがあります" };
}
