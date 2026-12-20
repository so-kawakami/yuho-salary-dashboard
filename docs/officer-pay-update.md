# 報酬1億円以上の役員ページの更新手順

役員ごとのページ（`/executive/[id]`）と一覧（`/ranking/executive-pay/individual`）は、
`src/data/generated/officers.json` が空のあいだは何も生成されず、一覧は noindex になる。
データを入れると自動で公開され、sitemap にも載る。

## 初回（2026年3月期のデータを入れる）

```bash
npx tsx scripts/migrate-db.ts            # 念のため
npx tsx scripts/fetch-officer-pay.ts --discover S100YJ18   # キオクシアHDで要素名と抽出結果を確認
npx tsx scripts/fetch-officer-pay.ts     # 各社の最新期（約4,000件・30〜40分）
npx tsx scripts/export-json.ts
git add data/yuho.db src/data/generated && git commit -m "data: 報酬1億円以上の役員を追加"
```

`--discover` の「抽出結果」に氏名・役職・金額が並んでいれば本実行してよい。
空なら要素名が想定と違うので、上に出る `...EachDirectorOrOtherOfficer` 系の行を見て
`extractOfficerPay` の判定を直す。

このスクリプトは、あわせて従業員数を単体（NonConsolidatedMember）の値に直す。
これまでは連結の人数が入っている会社があった（例：三井物産 55,463名）。

## 毎年6月下旬（3月決算の有報が出たら）

1. `npx tsx scripts/batch-fetch.ts --start 2027-06-15 --end 2027-06-30` で年収データを取り込む
2. `npx tsx scripts/fetch-officer-pay.ts --fy 2027-03` で役員の個別開示を取り込む
3. `npx tsx scripts/export-json.ts` → コミットして push

報道で報酬額が話題になるのは提出が集中する6月下旬〜7月上旬なので、提出が多い日ごとに
1〜2を回すと早く出せる。
