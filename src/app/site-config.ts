const inferredSiteOrigin = "https://fumu.world";

const normalizeBasePath = (path: string): string => {
  const trimmed = path.trim();
  if (!trimmed || trimmed === "/") {
    return "";
  }

  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeadingSlash.replace(/\/+$/, "");
};

const basePath = normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH ?? "");
const siteOrigin =
  (process.env.NEXT_PUBLIC_SITE_URL ?? inferredSiteOrigin).replace(/\/$/, "");
const canonicalPath = basePath ? `${basePath}/` : "/";
const homeUrl = `${siteOrigin}${canonicalPath}`;

export const siteConfig = {
  basePath,
  canonicalPath,
  homeUrl,
  title: "FUMU | Handmade Chilli Oil & Kimchi in Bolton",
  description: "Explore FUMU Original and Superhot chilli oils and small-batch kimchi, handmade in Bolton, Greater Manchester. Meet the range and check ingredients.",
  shareImage: homeUrl + "assets/prod_edites.png",
  siteOrigin,
};
