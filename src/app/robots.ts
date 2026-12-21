import type { MetadataRoute } from "next";

const SITE_URL = "https://yuho-nenshu.com";

// 検索流入につながらないのに全ページを巡回する SEO 分析ツール系のクローラー。
// Vercel の無料枠（ISR Reads）を圧迫するため巡回を断る。
// robots.txt は行儀のよいクローラーにしか効かない点に注意。
const BLOCKED_BOTS = [
  "AhrefsBot",
  "SemrushBot",
  "MJ12bot",
  "DotBot",
  "BLEXBot",
  "DataForSeoBot",
  "serpstatbot",
  "Barkrowler",
  "PetalBot",
  "SERankingBacklinksBot",
  // Meta の検索・AI 用インデクサー。Vercel の計測で1日2,000回前後と
  // 最も多く巡回していたが、検索流入にはつながっていない。
  "meta-webindexer",
  // AI の学習用データを集めるクローラー。検索流入には一切つながらず、
  // 全ページを巡回して ISR Reads を消費する。
  // ※ AI 検索の回答に引用されるための OAI-SearchBot・PerplexityBot・
  //   ChatGPT-User（人が質問したときだけ読みに来る）はあえて止めない。
  // ※ Bytespider など robots.txt を守らないものは、Vercel の Firewall で
  //   止める必要がある（コードでは対応できない）。
  "GPTBot",
  "ClaudeBot",
  "anthropic-ai",
  "CCBot",
  "Bytespider",
  "Amazonbot",
  "meta-externalagent",
  "cohere-ai",
  "Diffbot",
  "ImagesiftBot",
  "Omgilibot",
  "Timpibot",
];

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: BLOCKED_BOTS, disallow: "/" },
      {
        userAgent: "*",
        allow: "/",
        // 比較ページはクロールさせない。事前生成していない組み合わせは
        // アクセスのたびに生成され（ISR Write）、ページ内の関連比較リンクを
        // 辿られて読み込みが連鎖的に増え、無料枠を使い切る原因になっていた。
        // A-vs-B と B-vs-A が重複ページになる問題（GSC で検出）も同時に解消する。
        // 人間の利用は制限されない。
        disallow: "/compare/",
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
