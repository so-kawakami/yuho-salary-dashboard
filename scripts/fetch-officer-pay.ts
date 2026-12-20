/**
 * 報酬1億円以上の役員の個別開示と、単体の従業員数を有報から取り直すスクリプト
 *
 * 有報の「提出会社の役員ごとの連結報酬等の総額等」（報酬1億円以上の役員は氏名と金額を開示）を
 * 役員ごとに officer_pay テーブルへ保存する。あわせて、従業員数を単体（NonConsolidatedMember）
 * の値で salary_data.employees に上書きする（平均年収は単体の数字なので、人数も単体で揃える）。
 *
 * 使い方:
 *   npx tsx scripts/fetch-officer-pay.ts                 # 各社の最新期だけ（約4,000件、30〜40分）
 *   npx tsx scripts/fetch-officer-pay.ts --fy 2027-03    # 決算期を指定（6月の更新時など）
 *   npx tsx scripts/fetch-officer-pay.ts --all-years     # 全期（従業員数を全期で直したいとき）
 *   npx tsx scripts/fetch-officer-pay.ts --discover S100YJ18  # 1件だけ、役員関連の要素を全部表示して終了
 *   npx tsx scripts/export-json.ts                       # その後 JSON に書き出す
 *
 * 要素名は年によって変わることがあるので、決め打ちにせず
 * 「EachDirectorOrOtherOfficer を含む要素」をコンテキストごとにまとめて読む。
 * 初回や新しい年度の前には --discover で1社分の出力を目で確かめること。
 */

import fs from "fs";
import path from "path";
import Database from "better-sqlite3";
import AdmZip from "adm-zip";

const API_BASE = "https://api.edinet-fsa.go.jp/api/v2";
const DB_PATH = path.join(process.cwd(), "data", "yuho.db");
const RATE_LIMIT_MS = 500;
const MIN_PAY = 100_000_000; // 1億円以上だけ残す（開示義務の線）

const EMPLOYEES_TAG = "jpcrp_cor:NumberOfEmployees";

function getApiKey(): string {
  const envPath = path.join(process.cwd(), ".env");
  const envContent = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf-8") : "";
  const match = envContent.match(/^EDINET_API_KEY=(.+)$/m);
  if (!match) {
    console.error("❌ EDINET_API_KEY が .env に設定されていません");
    process.exit(1);
  }
  return match[1].trim();
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function decodeBuffer(buf: Buffer): string {
  if (buf[0] === 0xff && buf[1] === 0xfe) return buf.toString("utf16le");
  return buf.toString("utf-8");
}

async function fetchWithRetry(url: string, retries = 3): Promise<Response | null> {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
      if (res.status === 404) return null;
    } catch {
      // 再試行
    }
    await sleep(2000 * (i + 1));
  }
  return null;
}

type Row = { tagId: string; context: string; value: string };

async function downloadRows(docId: string, apiKey: string): Promise<Row[] | null> {
  const res = await fetchWithRetry(`${API_BASE}/documents/${docId}?type=5&Subscription-Key=${apiKey}`);
  if (!res) return null;
  let zip: AdmZip;
  try {
    zip = new AdmZip(Buffer.from(await res.arrayBuffer()));
  } catch {
    return null;
  }
  const rows: Row[] = [];
  for (const entry of zip.getEntries()) {
    if (!entry.entryName.endsWith(".csv")) continue;
    for (const line of decodeBuffer(entry.getData()).split("\n")) {
      const cols = line.split("\t").map((c) => c.replace(/"/g, "").trim());
      if (!cols[0] || !cols[8]) continue;
      rows.push({ tagId: cols[0], context: cols[2] ?? "", value: cols[8] });
    }
  }
  return rows;
}

export type OfficerPay = { name: string; title: string | null; total: number };

/** 役員ごとの連結報酬等を、コンテキストごとにまとめて読む */
export function extractOfficerPay(rows: Row[]): OfficerPay[] {
  const byContext = new Map<string, { name?: string; title?: string; total?: number }>();
  for (const r of rows) {
    if (!/EachDirectorOrOtherOfficer/.test(r.tagId)) continue;
    if (/TextBlock$/.test(r.tagId)) continue;
    if (!r.context.startsWith("CurrentYear")) continue;
    const e = byContext.get(r.context) ?? {};
    if (/Name/.test(r.tagId) && !/CompanyName|NameOfCompany/.test(r.tagId)) e.name ??= r.value;
    else if (/Title|Position|OfficerCategory/.test(r.tagId)) e.title ??= r.value;
    else if (/^jpcrp_cor:TotalAmount/.test(r.tagId)) {
      const n = parseInt(r.value, 10);
      if (Number.isFinite(n)) e.total = Math.max(e.total ?? 0, n);
    }
    byContext.set(r.context, e);
  }
  // 同じ人が支払い会社ごとに複数行になる場合があるので、氏名でまとめて最大値（総額）を採る
  const byName = new Map<string, OfficerPay>();
  for (const e of byContext.values()) {
    if (!e.name || !e.total || e.total < MIN_PAY) continue;
    const name = e.name.replace(/[\s\u3000]+/g, " ").trim();
    const prev = byName.get(name);
    if (!prev || e.total > prev.total) byName.set(name, { name, title: e.title ?? prev?.title ?? null, total: e.total });
  }
  return [...byName.values()].sort((a, b) => b.total - a.total);
}

/** 単体の従業員数。単体の値がなければ（子会社のない会社など）メンバーなしの当期末の値 */
export function extractNonConsolidatedEmployees(rows: Row[]): number | null {
  let plain: number | null = null;
  for (const r of rows) {
    if (r.tagId !== EMPLOYEES_TAG || !r.context.startsWith("CurrentYearInstant")) continue;
    const n = parseInt(r.value, 10);
    if (!(n > 0)) continue;
    if (r.context === "CurrentYearInstant_NonConsolidatedMember") return n;
    if (r.context === "CurrentYearInstant") plain = n;
  }
  return plain;
}

async function main() {
  const args = process.argv.slice(2);
  const apiKey = getApiKey();

  const discoverIdx = args.indexOf("--discover");
  if (discoverIdx >= 0) {
    const docId = args[discoverIdx + 1];
    const rows = await downloadRows(docId, apiKey);
    if (!rows) return console.error("❌ ダウンロードできませんでした");
    for (const r of rows) {
      if (/Officer|NumberOfEmployees/.test(r.tagId)) console.log(`${r.tagId}\t${r.context}\t${r.value.slice(0, 60)}`);
    }
    console.log("\n▶ 抽出結果:", extractOfficerPay(rows));
    console.log("▶ 単体従業員数:", extractNonConsolidatedEmployees(rows));
    return;
  }

  const db = new Database(DB_PATH);
  db.exec(`CREATE TABLE IF NOT EXISTS officer_pay (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL REFERENCES companies(id),
    fiscal_year TEXT NOT NULL,
    doc_id TEXT NOT NULL,
    name TEXT NOT NULL,
    title TEXT,
    total_yen INTEGER NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE UNIQUE INDEX IF NOT EXISTS officer_pay_uniq ON officer_pay(company_id, fiscal_year, name);`);

  const fyIdx = args.indexOf("--fy");
  const fy = fyIdx >= 0 ? args[fyIdx + 1] : null;
  const allYears = args.includes("--all-years");

  const targets = db
    .prepare(
      allYears
        ? `SELECT id, company_id, fiscal_year, doc_id FROM salary_data`
        : fy
          ? `SELECT id, company_id, fiscal_year, doc_id FROM salary_data WHERE fiscal_year = ?`
          : `SELECT s.id, s.company_id, s.fiscal_year, s.doc_id FROM salary_data s
             WHERE s.fiscal_year = (SELECT MAX(fiscal_year) FROM salary_data WHERE company_id = s.company_id)`
    )
    .all(...(fy && !allYears ? [fy] : [])) as { id: number; company_id: number; fiscal_year: string; doc_id: string }[];

  console.log(`🔍 ${targets.length}件の有報を読みます`);
  const upsert = db.prepare(
    `INSERT INTO officer_pay (company_id, fiscal_year, doc_id, name, title, total_yen) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(company_id, fiscal_year, name) DO UPDATE SET title = excluded.title, total_yen = excluded.total_yen, doc_id = excluded.doc_id`
  );
  const setEmployees = db.prepare(`UPDATE salary_data SET employees = ? WHERE id = ?`);

  let officers = 0;
  let empFixed = 0;
  let failed = 0;
  for (let i = 0; i < targets.length; i++) {
    const t = targets[i];
    await sleep(RATE_LIMIT_MS);
    const rows = await downloadRows(t.doc_id, apiKey).catch(() => null);
    if (!rows) {
      failed++;
      continue;
    }
    for (const o of extractOfficerPay(rows)) {
      upsert.run(t.company_id, t.fiscal_year, t.doc_id, o.name, o.title, o.total);
      officers++;
    }
    const emp = extractNonConsolidatedEmployees(rows);
    if (emp) {
      const r = setEmployees.run(emp, t.id);
      if (r.changes) empFixed++;
    }
    if ((i + 1) % 100 === 0) console.log(`  ${i + 1}/${targets.length}  役員${officers}名  失敗${failed}`);
  }
  console.log(`\n✅ 役員 ${officers}名を保存、従業員数 ${empFixed}件を単体の値で更新、取得失敗 ${failed}件`);
  console.log("   次に npx tsx scripts/export-json.ts を実行してください");
}

if (process.argv[1]?.endsWith("fetch-officer-pay.ts")) {
  main().catch(console.error);
}
