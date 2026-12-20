import { ImageResponse } from "next/og";
import { loadJapaneseFont } from "@/lib/og-font";
import { QUIZ_QUESTIONS, quizTitle } from "@/lib/quiz-titles";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "平均年収当てクイズの結果";

export default async function Image({
  params,
}: {
  params: Promise<{ score: string }>;
}) {
  const { score: raw } = await params;
  const parsed = /^\d+$/.test(raw) ? parseInt(raw, 10) : 0;
  const score = Math.min(Math.max(parsed, 0), QUIZ_QUESTIONS);
  const { title } = quizTitle(score);

  const allText =
    `有報年収ダッシュボード¥平均年収当てクイズ問中正解称号この会社の、当てられる？あなたは何わかるyuho-nenshu.com/quiz0123456789「」→　` +
    title;
  const fontData = await loadJapaneseFont(allText);
  const options = fontData
    ? { fonts: [{ name: "NotoSansJP", data: fontData, weight: 700 as const }] }
    : {};

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "52px 64px",
          background: "#17437d",
          fontFamily: fontData ? "NotoSansJP" : "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "12px",
                background: "#1e56a0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "22px",
                color: "white",
              }}
            >
              ¥
            </div>
            <span style={{ color: "rgba(255,255,255,0.7)", fontSize: "20px" }}>有報年収ダッシュボード</span>
          </div>
          <div
            style={{
              background: "rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.25)",
              borderRadius: "999px",
              padding: "8px 20px",
              color: "#dfe6ef",
              fontSize: "20px",
              display: "flex",
            }}
          >
            平均年収当てクイズ
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ color: "rgba(255,255,255,0.85)", fontSize: "34px", display: "flex" }}>
            この会社の平均年収、当てられる？
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: "20px" }}>
            <span style={{ fontSize: "170px", color: "#ffffff", lineHeight: 1 }}>{String(score)}</span>
            <span style={{ fontSize: "48px", color: "#a3bedd" }}>{`/ ${QUIZ_QUESTIONS}問正解`}</span>
          </div>
          <div style={{ display: "flex", color: "#ffffff", fontSize: "44px", marginTop: "8px" }}>
            {`称号「${title}」`}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ color: "rgba(255,255,255,0.6)", fontSize: "24px" }}>あなたは何問わかる？ →</span>
          <span style={{ color: "rgba(255,255,255,0.45)", fontSize: "20px" }}>yuho-nenshu.com/quiz</span>
        </div>
      </div>
    ),
    { ...size, ...options }
  );
}
