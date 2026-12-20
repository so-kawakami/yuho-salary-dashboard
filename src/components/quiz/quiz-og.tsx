import type { ReactNode } from "react";
import { ImageResponse } from "next/og";
import { loadJapaneseFont } from "@/lib/og-font";
import { QUIZ_NAMES, QUIZ_QUESTIONS, quizTitle, type QuizKind } from "@/lib/quiz-titles";

// クイズのOG画像（1200x630）。結果画像とスタート画面の画像を作る。

export const QUIZ_OG_SIZE = { width: 1200, height: 630 };

const HEADLINE: Record<QuizKind, string> = {
  salary: "この会社の平均年収、当てられる？",
  company: "この会社、どこでしょう？",
};
const SUBLINE: Record<QuizKind, string> = {
  salary: "有名企業を4択で・全10問・約40秒",
  company: "年収・年齢・勤続年数から会社を当てる・全10問",
};
const PATH: Record<QuizKind, string> = { salary: "yuho-nenshu.com/quiz", company: "yuho-nenshu.com/quiz/company" };

function Frame({ kind, children }: { kind: QuizKind; children: ReactNode }) {
  return (
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "52px 64px",
        background: "#17437d",
        fontFamily: "NotoSansJP",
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
          {QUIZ_NAMES[kind]}
        </div>
      </div>
      {children}
    </div>
  );
}

async function fontOptions(text: string) {
  const fontData = await loadJapaneseFont(
    `有報年収ダッシュボード¥問中正解称号あなたは何わかる「」→/.・0123456789　${text}`
  );
  return fontData ? { fonts: [{ name: "NotoSansJP", data: fontData, weight: 700 as const }] } : {};
}

export async function quizResultImage(kind: QuizKind, rawScore: string) {
  const parsed = /^\d+$/.test(rawScore) ? parseInt(rawScore, 10) : 0;
  const score = Math.min(Math.max(parsed, 0), QUIZ_QUESTIONS);
  const { title } = quizTitle(score, kind);
  const options = await fontOptions(QUIZ_NAMES[kind] + HEADLINE[kind] + PATH[kind] + title);

  return new ImageResponse(
    (
      <Frame kind={kind}>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ color: "rgba(255,255,255,0.85)", fontSize: "34px", display: "flex" }}>{HEADLINE[kind]}</div>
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
          <span style={{ color: "rgba(255,255,255,0.45)", fontSize: "20px" }}>{PATH[kind]}</span>
        </div>
      </Frame>
    ),
    { ...QUIZ_OG_SIZE, ...options }
  );
}

export async function quizCoverImage(kind: QuizKind) {
  const options = await fontOptions(QUIZ_NAMES[kind] + HEADLINE[kind] + SUBLINE[kind] + PATH[kind]);
  return new ImageResponse(
    (
      <Frame kind={kind}>
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ color: "#ffffff", fontSize: "76px", display: "flex", lineHeight: 1.2 }}>{HEADLINE[kind]}</div>
          <div style={{ color: "rgba(255,255,255,0.75)", fontSize: "30px", display: "flex" }}>{SUBLINE[kind]}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <span style={{ color: "rgba(255,255,255,0.45)", fontSize: "20px" }}>{PATH[kind]}</span>
        </div>
      </Frame>
    ),
    { ...QUIZ_OG_SIZE, ...options }
  );
}
