"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { ResponsiveContainer } from "recharts";

/**
 * ResponsiveContainer をブラウザで描画したあとにだけ出す。
 *
 * 静的書き出しのとき（サーバー側）は要素の大きさが測れないので、recharts は
 * 中身を描かずに「width(-1) and height(-1)」の警告を出す。全ページ分で
 * ビルドログが数万行埋まるため、サーバー側では同じ大きさの空の枠だけを返す。
 * 表示される結果は今までと同じ（グラフはもともとブラウザでしか描かれていない）。
 */
export function ChartContainer(props: ComponentProps<typeof ResponsiveContainer>) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) {
    return <div style={{ width: props.width ?? "100%", height: props.height ?? "100%" }} />;
  }
  return <ResponsiveContainer {...props} />;
}
