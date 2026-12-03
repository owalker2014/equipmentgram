/** @type {import('next').NextConfig} */

const withPWA = require("next-pwa")({
  dest: "public",
  register: true,
  skipWaiting: true,
  cacheOnFrontEndNav: true,
  // aggressiveFrontEndNavCaching: true,
  reloadOnOnline: true,
  // swcMinify: true,
  disable: process.env.NODE_ENV === "development",
  disableDevLogs: true,
});

const nextConfig = withPWA({
  reactStrictMode: true,
  experimental: {
    // The blog's HTML cleaner must be loaded by Node.js itself, not bundled.
    serverComponentsExternalPackages: ["sanitize-html"],
  },
  // The old "send me an inspector" service and the old /admin area were
  // retired in November 2026. Their addresses now lead somewhere useful.
  async redirects() {
    return [
      { source: "/admin/users", destination: "/studio/people", permanent: false },
      { source: "/admin/:path*", destination: "/studio", permanent: false },
      { source: "/inspection-request", destination: "/", permanent: false },
    ];
  },
  // async rewrites() {
  //   return [
  //     {
  //       source: '/how-it-works',
  //       destination: '/contact-us',
  //     },
  //   ];
  // },
});

module.exports = nextConfig;
