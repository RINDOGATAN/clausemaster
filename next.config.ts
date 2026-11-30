import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Files in public/ are served with max-age=0 by default, so every visit
// revalidated the hero video and the logos. They change rarely and keep their
// names, so a day of caching (and a week of stale-while-revalidate) is safe.
const STATIC_ASSET_CACHE = "public, max-age=86400, stale-while-revalidate=604800";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:file(hero-clausemaster-v2-bg\\.mp4|logo-negative\\.svg|simbol-negative\\.svg|favicon\\.svg|favicon\\.png|apple-touch-icon\\.png|icon-192\\.png|icon-512\\.png)",
        headers: [{ key: "Cache-Control", value: STATIC_ASSET_CACHE }],
      },
    ];
  },
  serverExternalPackages: ["pdf-parse"],
};

export default withNextIntl(nextConfig);
