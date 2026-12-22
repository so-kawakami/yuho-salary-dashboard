/**
 * next build（output: "export"）のあとに out/ を Cloudflare Pages 向けに整える。
 *
 * Cloudflare（Pages・Workers の静的ファイル）の無料プランは1回のデプロイで20,000ファイルまで。
 * 書き出しはページごとにクライアント遷移用の RSC ファイル（*.txt）を最大9個作り、
 * 合計が4万ファイルを超えるため、それらを消す。
 * 消してもページ本体（.html）にデータは埋め込まれているので表示は変わらない。
 * リンクをたどったときは通常のページ読み込みになる（Next.js が RSC を取れないと自動でそうする）。
 */
import fs from "fs";
import path from "path";

const OUT = path.join(process.cwd(), "out");
const KEEP = new Set(["robots.txt", "ads.txt"]);
let removed = 0;
let kept = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(p);
      if (fs.readdirSync(p).length === 0) fs.rmdirSync(p);
    } else if (entry.name.endsWith(".txt") && !(dir === OUT && KEEP.has(entry.name))) {
      fs.unlinkSync(p);
      removed++;
    } else {
      kept++;
    }
  }
}

if (!fs.existsSync(OUT)) {
  console.error("out/ がありません。next build を先に実行してください");
  process.exit(1);
}
walk(OUT);
console.log(`postbuild: RSCファイル ${removed}件を削除、残り ${kept}ファイル`);
if (kept > 20000) {
  console.error("Cloudflare Pages の上限（20,000ファイル）を超えています");
  process.exit(1);
}
