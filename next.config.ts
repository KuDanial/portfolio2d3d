import type { NextConfig } from "next";

const config: NextConfig = {
  // Produces a plain static site in /out that any host can serve.
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  // Artwork and screenshots are already sized and compressed.
  images: { unoptimized: true },
  devIndicators: false,
};

export default config;
