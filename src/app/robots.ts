import type { MetadataRoute } from "next";
import { sitePolicy } from "@/lib/site-metadata";

export default function robots(): MetadataRoute.Robots {
  const { index, origin } = sitePolicy();
  return index && origin
    ? {
        rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/learning-preview/"] },
        sitemap: origin + "/sitemap.xml",
      }
    : { rules: { userAgent: "*", disallow: "/" } };
}
