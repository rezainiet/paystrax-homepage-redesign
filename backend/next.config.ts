import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Put per-request brand metadata in the initial head for crawlers and link previews.
  htmlLimitedBots: /.*/,
  reactStrictMode: true,
  devIndicators: false,
  outputFileTracingRoot: path.join(__dirname),
};

export default nextConfig;

