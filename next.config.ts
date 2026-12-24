import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static: `next build` writes ./out, ready for GitHub Pages.
  output: "export",
  // /blog/ is written as blog/index.html, which any static host serves without rewrites.
  trailingSlash: true,
};

export default createMDX()(nextConfig);
