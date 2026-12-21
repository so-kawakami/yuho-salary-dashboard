import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cloudflare Pages に静的ファイルとして置くため、全ページをビルド時に書き出す
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
