import type { NextConfig } from "next";

// Address of the backend project (no trailing slash, no /api/v1).
// The browser never calls it directly: requests to /api/v1/* on THIS site are
// proxied to the backend, so the login cookie is a normal first-party cookie.
const API_URL = (process.env.API_URL ?? "http://localhost:3000").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  images: {
    // Product, category and store images are served by Cloudinary.
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
  async rewrites() {
    return [{ source: "/api/v1/:path*", destination: `${API_URL}/api/v1/:path*` }];
  },
};

export default nextConfig;
