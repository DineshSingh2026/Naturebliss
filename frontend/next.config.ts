import type { NextConfig } from "next";

const api = process.env.API_URL ?? "http://localhost:4000";

const config: NextConfig = {
  poweredByHeader: false,
  images: { localPatterns: [{ pathname: "/images/**" }, { pathname: "/api/media/**" }] },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${api}/api/:path*` }];
  },
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    ] }];
  },
};
export default config;
