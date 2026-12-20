import { ImageResponse } from "next/og";
import { loadJapaneseFont } from "@/lib/og-font";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "平均年収当てクイズ";

export default async function Image() {
  const allText = "有報年収ダッシュボード¥平均年収当てクイズこの会社の、当てられる？全問約秒有名企業を択でyuho-nenshu.com/quiz01234567890・　";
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
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ color: "#a3bedd", fontSize: "36px", display: "flex" }}>平均年収当てクイズ</div>
          <div style={{ color: "#ffffff", fontSize: "76px", display: "flex", lineHeight: 1.2 }}>
            この会社の平均年収、当てられる？
          </div>
          <div style={{ color: "rgba(255,255,255,0.75)", fontSize: "30px", display: "flex" }}>
            有名企業を4択で・全10問・約40秒
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <span style={{ color: "rgba(255,255,255,0.45)", fontSize: "20px" }}>yuho-nenshu.com/quiz</span>
        </div>
      </div>
    ),
    { ...size, ...options }
  );
}
