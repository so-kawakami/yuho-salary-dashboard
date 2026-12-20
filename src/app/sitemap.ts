import type { MetadataRoute } from "next";
import companiesJson from "@/data/generated/companies.json";
import { getAllIndustrySlugs, getExecPayIndustries } from "@/db/safe-queries";
import { SALARY_BANDS } from "@/lib/salary-bands";
import { estimateFilingDate, latestDate } from "@/lib/filing-date";

const SITE_URL = "https://yuho-nenshu.com";

type CompanyEntry = { salaryHistory?: { fiscalYear?: string | null }[] };

// 企業ごとの最新決算期から、有報の提出（＝ページ内容の更新）日を推定する。
const companyLastModified = new Map<string, Date | undefined>();
for (const [code, entry] of Object.entries(companiesJson as unknown as Record<string, CompanyEntry>)) {
  const history = entry.salaryHistory ?? [];
  companyLastModified.set(code, estimateFilingDate(history[history.length - 1]?.fiscalYear));
}

// ランキング・業界ページなど集計ページの更新日 = 最も新しいデータの提出日。
const dataLastModified = latestDate([...companyLastModified.values()]);

export default function sitemap(): MetadataRoute.Sitemap {
  // lastModified にはビルド日時ではなく、データが実際に変わった日を入れる。
  // 毎ビルド全ページの日付が変わると、Google は lastmod を当てにしなくなる。
  const dataUpdated = dataLastModified;

  // 静的ページ
  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: dataUpdated, changeFrequency: "monthly", priority: 1.0 },
    { url: `${SITE_URL}/ranking`, lastModified: dataUpdated, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/industries`, lastModified: dataUpdated, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/search`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/trends`, lastModified: dataUpdated, changeFrequency: "monthly", priority: 0.7 },
    // 運営情報ページはデータと連動しないので lastModified を付けない
    { url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/contact`, changeFrequency: "yearly", priority: 0.3 },
  ];

  // 独自指標ランキングページ
  const specialRankingPages: MetadataRoute.Sitemap = [
    "executive-pay",
    "sales-per-employee",
    "female-managers",
    "long-tenure",
    "young-high-income",
  ].map((slug) => ({
    url: `${SITE_URL}/ranking/${slug}`,
    lastModified: dataUpdated,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  // 役員報酬の特集ページ（1億円以上一覧・業界別）
  const execPayPages: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/ranking/executive-pay/1oku`,
      lastModified: dataUpdated,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    ...getExecPayIndustries().map(({ industry }) => ({
      url: `${SITE_URL}/ranking/executive-pay/${encodeURIComponent(industry)}`,
      lastModified: dataUpdated,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];

  // 年収帯別の企業一覧ページ（ロングテール）
  const salaryBandPages: MetadataRoute.Sitemap = SALARY_BANDS.map((b) => ({
    url: `${SITE_URL}/salary/${b.slug}`,
    lastModified: dataUpdated,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // 年収偏差値チェッカー結果ページ（事前生成分）
  const checkerPages: MetadataRoute.Sitemap = [];
  for (let s = 100; s <= 2000; s += 50) {
    checkerPages.push({
      url: `${SITE_URL}/checker/${s}`,
      lastModified: dataUpdated,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    });
  }

  // 業界別個別ページ
  const industrySlugs = getAllIndustrySlugs();
  const industryPages: MetadataRoute.Sitemap = industrySlugs.map((slug) => ({
    url: `${SITE_URL}/industries/${encodeURIComponent(slug)}`,
    lastModified: dataUpdated,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  // 企業個別ページ（全4,000社以上）
  const companyPages: MetadataRoute.Sitemap = Object.keys(companiesJson).map((code) => ({
    url: `${SITE_URL}/company/${code}`,
    lastModified: companyLastModified.get(code),
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));

  // 比較ページ（/compare/）は robots.txt でクロールを断っているため sitemap には載せない。
  // 事前生成していない組み合わせはアクセスのたびに生成され（ISR Write）、
  // そのページ内の関連比較リンクを辿られて読み込みが連鎖的に増えるため。
  // 人間は今までどおり比較機能を使える。

  return [...staticPages, ...specialRankingPages, ...execPayPages, ...salaryBandPages, ...checkerPages, ...industryPages, ...companyPages];
}
