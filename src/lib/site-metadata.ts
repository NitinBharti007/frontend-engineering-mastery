import type { Metadata } from "next";
import { deploymentPolicy } from "./deployment-model";

export const siteName = "Frontend Engineering Mastery";
export const siteDescription =
  "A practical frontend engineering handbook with clear explanations, interactive examples, a structured roadmap and interview practice.";

export function sitePolicy() {
  return deploymentPolicy(process.env);
}

export function publicMetadata(path: string, title: string, description: string): Metadata {
  const policy = sitePolicy();
  const url = policy.origin ? new URL(path, policy.origin).href : undefined;
  return {
    title,
    description,
    robots: { index: policy.index, follow: policy.index },
    ...(url
      ? {
          alternates: { canonical: url },
          openGraph: {
            type: "website",
            siteName,
            title,
            description,
            url,
            images: [
              {
                url: new URL("/opengraph-image", policy.origin!).href,
                width: 1200,
                height: 630,
                alt: siteName,
              },
            ],
          },
          twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [new URL("/opengraph-image", policy.origin!).href],
          },
        }
      : {}),
  };
}
